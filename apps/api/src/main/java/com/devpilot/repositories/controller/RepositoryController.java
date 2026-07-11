package com.devpilot.repositories.controller;

import com.devpilot.auth.model.User;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.repositories.model.ProjectRepositoryLink;
import com.devpilot.repositories.model.RepositoryConnection;
import com.devpilot.repositories.model.RepositorySnapshot;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.repositories.repository.RepositoryConnectionRepository;
import com.devpilot.repositories.repository.RepositorySnapshotRepository;
import com.devpilot.shared.dto.repository.ConnectRepositoryRequest;
import com.devpilot.shared.dto.repository.LinkRepositoryRequest;
import com.devpilot.shared.dto.repository.RepositoryConnectionResponse;
import com.devpilot.shared.dto.repository.RepositoryResponse;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/repositories")
public class RepositoryController {

  private final RepositoryConnectionRepository repositoryConnectionRepository;
  private final ProjectRepositoryLinkRepository projectRepositoryLinkRepository;
  private final RepositorySnapshotRepository repositorySnapshotRepository;
  private final UserRepository userRepository;
  private final ProjectRepository projectRepository;

  public RepositoryController(
    RepositoryConnectionRepository repositoryConnectionRepository,
    ProjectRepositoryLinkRepository projectRepositoryLinkRepository,
    RepositorySnapshotRepository repositorySnapshotRepository,
    UserRepository userRepository,
    ProjectRepository projectRepository
  ) {
    this.repositoryConnectionRepository = repositoryConnectionRepository;
    this.projectRepositoryLinkRepository = projectRepositoryLinkRepository;
    this.repositorySnapshotRepository = repositorySnapshotRepository;
    this.userRepository = userRepository;
    this.projectRepository = projectRepository;
  }

  @GetMapping("/connections")
  public List<RepositoryConnectionResponse> listConnections() {
    return currentUser()
      .map(user -> repositoryConnectionRepository.findAll().stream()
        .filter(connection -> connection.getOwnerId().equals(user.getId()))
        .map(connection -> new RepositoryConnectionResponse(
          connection.getId(),
          connection.getProvider(),
          connection.getUpdatedAt().toString(),
          connection.getCreatedAt()
        ))
        .toList())
      .orElse(List.of());
  }

  @PostMapping("/connections")
  public ResponseEntity<RepositoryConnectionResponse> connect(@Valid @RequestBody ConnectRepositoryRequest request) {
    return currentUser()
      .map(user -> {
        Optional<RepositoryConnection> existing = repositoryConnectionRepository.findByOwnerIdAndProvider(user.getId(), request.provider());
        RepositoryConnection connection = existing.orElseGet(() -> new RepositoryConnection(user.getId(), request.provider(), request.accessToken()));
        connection.setAccessToken(request.accessToken());
        connection.setUpdatedAt(Instant.now());
        RepositoryConnection saved = repositoryConnectionRepository.save(connection);
        return ResponseEntity.ok(new RepositoryConnectionResponse(saved.getId(), saved.getProvider(), saved.getUpdatedAt().toString(), saved.getCreatedAt()));
      })
      .orElseGet(() -> ResponseEntity.status(401).build());
  }

  @GetMapping("/projects/{projectId}")
  public List<RepositoryResponse> listForProject(@PathVariable String projectId) {
    return projectRepositoryLinkRepository.findByProjectId(projectId).stream()
      .map(link -> {
        RepositoryConnection connection = currentUser()
          .flatMap(user -> repositoryConnectionRepository.findByOwnerIdAndProvider(user.getId(), link.getProvider()))
          .orElse(null);
        RepositorySnapshot snapshot = repositorySnapshotRepository.findFirstByRepositoryLinkIdOrderByCreatedAtDesc(link.getId()).orElse(null);
        return new RepositoryResponse(
          link.getId(),
          connection != null ? connection.getId() : null,
          link.getName(),
          link.getOwner() + "/" + link.getName(),
          null,
          link.getProvider(),
          snapshot != null ? snapshot.getDefaultBranch() : null,
          snapshot != null ? snapshot.getLatestCommitSha() : null,
          snapshot != null ? snapshot.getLatestCommitMessage() : null,
          snapshot != null ? snapshot.getOpenPullRequests() : null,
          snapshot != null ? snapshot.getContributors() : null,
          snapshot != null ? snapshot.getReleases() : null,
          snapshot != null ? snapshot.getLastSyncedAt() : null,
          link.getCreatedAt()
        );
      })
      .toList();
  }

  @PostMapping("/links")
  public ResponseEntity<RepositoryResponse> linkRepository(@Valid @RequestBody LinkRepositoryRequest request) {
    Optional<User> currentUser = currentUser();
    if (currentUser.isEmpty()) {
      return ResponseEntity.status(401).build();
    }
    if (!projectRepository.existsById(request.projectId())) {
      return ResponseEntity.notFound().build();
    }

    String repositoryId = request.repositoryId();
    String owner = repositoryId.contains("/") ? repositoryId.substring(0, repositoryId.indexOf('/')) : "unknown";
    String name = repositoryId.contains("/") ? repositoryId.substring(repositoryId.indexOf('/') + 1) : repositoryId;

    Optional<ProjectRepositoryLink> existing = projectRepositoryLinkRepository.findByProjectIdAndRepositoryId(request.projectId(), repositoryId);
    if (existing.isPresent()) {
      ProjectRepositoryLink link = existing.get();
      RepositorySnapshot snapshot = syncSnapshot(link);
      RepositoryConnection connection = repositoryConnectionRepository.findByOwnerIdAndProvider(currentUser.get().getId(), link.getProvider()).orElse(null);
      return ResponseEntity.ok(buildResponse(link, connection, snapshot));
    }

    ProjectRepositoryLink link = projectRepositoryLinkRepository.save(new ProjectRepositoryLink(request.projectId(), repositoryId, owner, name));
    RepositorySnapshot snapshot = syncSnapshot(link);
    RepositoryConnection connection = repositoryConnectionRepository.findByOwnerIdAndProvider(currentUser.get().getId(), link.getProvider()).orElse(null);
    return ResponseEntity.ok(buildResponse(link, connection, snapshot));
  }

  @PostMapping("/links/{id}/sync")
  public ResponseEntity<RepositoryResponse> syncRepository(@PathVariable String id) {
    return projectRepositoryLinkRepository.findById(id)
      .map(link -> {
        RepositorySnapshot snapshot = syncSnapshot(link);
        RepositoryConnection connection = currentUser()
          .flatMap(user -> repositoryConnectionRepository.findByOwnerIdAndProvider(user.getId(), link.getProvider()))
          .orElse(null);
        return ResponseEntity.ok(buildResponse(link, connection, snapshot));
      })
      .orElseGet(() -> ResponseEntity.notFound().build());
  }

  private RepositorySnapshot syncSnapshot(ProjectRepositoryLink link) {
    RepositorySnapshot snapshot = repositorySnapshotRepository.findFirstByRepositoryLinkIdOrderByCreatedAtDesc(link.getId()).orElseGet(() -> new RepositorySnapshot(link.getId()));
    snapshot.setDefaultBranch("main");
    snapshot.setLatestCommitSha("sync-" + Instant.now().toEpochMilli());
    snapshot.setLatestCommitMessage("Synced from DevPilot");
    snapshot.setOpenPullRequests(0);
    snapshot.setContributors(1);
    snapshot.setReleases(0);
    snapshot.setLastSyncedAt(Instant.now().toString());
    return repositorySnapshotRepository.save(snapshot);
  }

  private RepositoryResponse buildResponse(ProjectRepositoryLink link, RepositoryConnection connection, RepositorySnapshot snapshot) {
    return new RepositoryResponse(
      link.getId(),
      connection != null ? connection.getId() : null,
      link.getName(),
      link.getOwner() + "/" + link.getName(),
      null,
      link.getProvider(),
      snapshot != null ? snapshot.getDefaultBranch() : null,
      snapshot != null ? snapshot.getLatestCommitSha() : null,
      snapshot != null ? snapshot.getLatestCommitMessage() : null,
      snapshot != null ? snapshot.getOpenPullRequests() : null,
      snapshot != null ? snapshot.getContributors() : null,
      snapshot != null ? snapshot.getReleases() : null,
      snapshot != null ? snapshot.getLastSyncedAt() : null,
      link.getCreatedAt()
    );
  }

  private Optional<User> currentUser() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || authentication.getName() == null) {
      return Optional.empty();
    }
    return userRepository.findByEmail(authentication.getName());
  }
}
