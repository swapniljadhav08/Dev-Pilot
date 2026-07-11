package com.devpilot.repositories.service;

import com.devpilot.repositories.model.ProjectRepositoryLink;
import com.devpilot.repositories.model.RepositoryConnection;
import com.devpilot.repositories.model.RepositorySnapshot;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.repositories.repository.RepositoryConnectionRepository;
import com.devpilot.repositories.repository.RepositorySnapshotRepository;
import com.devpilot.shared.service.EncryptionService;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
@SuppressWarnings({"unchecked", "null"})
public class RepositorySyncService {

  private static final Logger log = LoggerFactory.getLogger(RepositorySyncService.class);

  private final ProjectRepositoryLinkRepository projectRepositoryLinkRepository;
  private final RepositoryConnectionRepository repositoryConnectionRepository;
  private final RepositorySnapshotRepository repositorySnapshotRepository;
  private final EncryptionService encryptionService;
  private final GitHubClient gitHubClient;

  public RepositorySyncService(
    ProjectRepositoryLinkRepository projectRepositoryLinkRepository,
    RepositoryConnectionRepository repositoryConnectionRepository,
    RepositorySnapshotRepository repositorySnapshotRepository,
    EncryptionService encryptionService,
    GitHubClient gitHubClient
  ) {
    this.projectRepositoryLinkRepository = projectRepositoryLinkRepository;
    this.repositoryConnectionRepository = repositoryConnectionRepository;
    this.repositorySnapshotRepository = repositorySnapshotRepository;
    this.encryptionService = encryptionService;
    this.gitHubClient = gitHubClient;
  }

  public RepositorySnapshot syncSnapshot(ProjectRepositoryLink link, String userId) {
    RepositorySnapshot snapshot = repositorySnapshotRepository.findFirstByRepositoryLinkIdOrderByCreatedAtDesc(link.getId())
        .orElseGet(() -> new RepositorySnapshot(link.getId()));
    
    String defaultBranch = "main";
    String latestSha = "sync-" + Instant.now().toEpochMilli();
    String latestMsg = "Synced from DevPilot";
    int openPRs = 0;
    int contributors = 1;
    int releases = 0;

    String decryptedToken = "";
    if (userId != null) {
      Optional<RepositoryConnection> conn = repositoryConnectionRepository.findByOwnerIdAndProvider(userId, link.getProvider());
      if (conn.isPresent()) {
        decryptedToken = encryptionService.decrypt(conn.get().getAccessToken());
      }
    }

    if (!decryptedToken.isEmpty()) {
      try {
        Map<String, Object> details = gitHubClient.fetchRepoDetails(link.getOwner(), link.getName(), decryptedToken);
        if (details != null && details.containsKey("default_branch")) {
          defaultBranch = (String) details.get("default_branch");
        }
        
        List<Map<String, Object>> commits = gitHubClient.fetchCommits(link.getOwner(), link.getName(), decryptedToken);
        if (commits != null && !commits.isEmpty()) {
          latestSha = (String) commits.get(0).get("sha");
          Map<String, Object> commitNode = (Map<String, Object>) commits.get(0).get("commit");
          if (commitNode != null) {
            latestMsg = (String) commitNode.get("message");
          }
        }
        
        List<Map<String, Object>> prs = gitHubClient.fetchPullRequests(link.getOwner(), link.getName(), decryptedToken);
        if (prs != null) {
          openPRs = prs.size();
        }
        
        List<Map<String, Object>> releaseList = gitHubClient.fetchReleases(link.getOwner(), link.getName(), decryptedToken);
        if (releaseList != null) {
          releases = releaseList.size();
        }
        
        List<Map<String, Object>> contribs = gitHubClient.fetchContributors(link.getOwner(), link.getName(), decryptedToken);
        if (contribs != null) {
          contributors = contribs.size();
        }
      } catch (Exception e) {
        log.warn("Repository sync fetch failed for link {}", link.getId(), e);
      }
    }

    snapshot.setDefaultBranch(defaultBranch);
    snapshot.setLatestCommitSha(latestSha);
    snapshot.setLatestCommitMessage(latestMsg);
    snapshot.setOpenPullRequests(openPRs);
    snapshot.setContributors(contributors);
    snapshot.setReleases(releases);
    snapshot.setLastSyncedAt(Instant.now().toString());
    return repositorySnapshotRepository.save(snapshot);
  }
}
