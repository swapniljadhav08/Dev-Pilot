package com.devpilot.projects.controller;

import com.devpilot.auth.model.User;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.shared.util.SecurityUtils;
import com.devpilot.organizations.model.Organization;
import com.devpilot.organizations.repository.OrganizationRepository;
import com.devpilot.organizations.model.OrganizationMember;
import com.devpilot.organizations.repository.OrganizationMemberRepository;
import com.devpilot.projects.model.Project;
import com.devpilot.projects.model.ProjectMember;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.projects.repository.ProjectMemberRepository;
import com.devpilot.shared.dto.project.CreateProjectRequest;
import com.devpilot.shared.dto.project.ProjectDetailResponse;
import com.devpilot.shared.dto.project.ProjectListItemResponse;
import com.devpilot.shared.dto.project.ProjectResponse;
import com.devpilot.shared.dto.project.ProjectMemberResponse;
import com.devpilot.shared.dto.project.AddProjectMemberRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects")
@SuppressWarnings("null")
public class ProjectController {

  private final ProjectRepository projectRepository;
  private final OrganizationRepository organizationRepository;
  private final UserRepository userRepository;
  private final OrganizationMemberRepository organizationMemberRepository;
  private final ProjectMemberRepository projectMemberRepository;

  public ProjectController(
    ProjectRepository projectRepository,
    OrganizationRepository organizationRepository,
    UserRepository userRepository,
    OrganizationMemberRepository organizationMemberRepository,
    ProjectMemberRepository projectMemberRepository
  ) {
    this.projectRepository = projectRepository;
    this.organizationRepository = organizationRepository;
    this.userRepository = userRepository;
    this.organizationMemberRepository = organizationMemberRepository;
    this.projectMemberRepository = projectMemberRepository;
  }

  @GetMapping
  public List<ProjectListItemResponse> list() {
    return projectRepository.findAll().stream()
      .map(project -> {
        String organizationName = organizationRepository.findById(project.getOrganizationId()).map(Organization::getName).orElse("Unknown");
        return new ProjectListItemResponse(project.getId(), project.getName(), project.getDescription(), project.getOrganizationId(), organizationName, currentRole(project.getOrganizationId()));
      })
      .toList();
  }

  @GetMapping("/organization/{organizationId}")
  public List<ProjectListItemResponse> listByOrganization(@PathVariable String organizationId) {
    return projectRepository.findByOrganizationId(organizationId).stream()
      .map(project -> {
        String organizationName = organizationRepository.findById(project.getOrganizationId()).map(Organization::getName).orElse("Unknown");
        return new ProjectListItemResponse(project.getId(), project.getName(), project.getDescription(), project.getOrganizationId(), organizationName, currentRole(project.getOrganizationId()));
      })
      .toList();
  }

  @GetMapping("/{id}")
  public ResponseEntity<ProjectDetailResponse> detail(@PathVariable String id) {
    return projectRepository.findById(id)
      .map(project -> {
        String organizationName = organizationRepository.findById(project.getOrganizationId()).map(Organization::getName).orElse("Unknown");
        return ResponseEntity.ok(new ProjectDetailResponse(project.getId(), project.getName(), project.getDescription(), project.getOrganizationId(), organizationName, currentRole(project.getOrganizationId())));
      })
      .orElseGet(() -> ResponseEntity.notFound().build());
  }

  @PostMapping
  public ResponseEntity<ProjectResponse> create(@Valid @RequestBody CreateProjectRequest request) {
    Optional<User> userOpt = currentUser();
    if (userOpt.isEmpty()) {
      return ResponseEntity.status(401).build();
    }
    User user = userOpt.get();
    Optional<OrganizationMember> membership = organizationMemberRepository.findByOrganizationIdAndUserId(request.organizationId(), user.getId());
    if (membership.isEmpty() ||
        (membership.get().getRole() != OrganizationMember.MemberRole.OWNER &&
         membership.get().getRole() != OrganizationMember.MemberRole.ADMIN)) {
      return ResponseEntity.status(403).build();
    }
    Project project = projectRepository.save(new Project(request.name(), request.description(), request.organizationId()));
    // Add creator as LEAD Project Member
    projectMemberRepository.save(new ProjectMember(project.getId(), user.getId(), "LEAD"));
    return ResponseEntity.ok(new ProjectResponse(project.getId(), project.getName(), project.getDescription(), project.getOrganizationId()));
  }

  @GetMapping("/{id}/members")
  public ResponseEntity<List<ProjectMemberResponse>> listMembers(@PathVariable String id) {
    if (!projectRepository.existsById(id)) {
      return ResponseEntity.notFound().build();
    }
    List<ProjectMemberResponse> members = projectMemberRepository.findByProjectId(id).stream()
      .map(member -> {
        User u = userRepository.findById(member.getUserId()).orElse(null);
        return new ProjectMemberResponse(
          member.getId(),
          member.getProjectId(),
          member.getUserId(),
          u != null ? u.getEmail() : "unknown",
          u != null ? u.getFullName() : "Unknown User",
          member.getRole(),
          member.getCreatedAt().toString()
        );
      })
      .toList();
    return ResponseEntity.ok(members);
  }

  @PostMapping("/{id}/members")
  public ResponseEntity<ProjectMemberResponse> addMember(@PathVariable String id, @Valid @RequestBody AddProjectMemberRequest request) {
    Optional<Project> projectOpt = projectRepository.findById(id);
    if (projectOpt.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    Project project = projectOpt.get();
    Optional<User> currentUserOpt = currentUser();
    if (currentUserOpt.isEmpty()) {
      return ResponseEntity.status(401).build();
    }
    User currentUser = currentUserOpt.get();
    Optional<OrganizationMember> membership = organizationMemberRepository.findByOrganizationIdAndUserId(project.getOrganizationId(), currentUser.getId());
    if (membership.isEmpty() ||
        (membership.get().getRole() != OrganizationMember.MemberRole.OWNER &&
         membership.get().getRole() != OrganizationMember.MemberRole.ADMIN)) {
      return ResponseEntity.status(403).build();
    }

    Optional<User> targetUserOpt = userRepository.findByEmail(request.email());
    if (targetUserOpt.isEmpty()) {
      return ResponseEntity.badRequest().build();
    }
    User targetUser = targetUserOpt.get();

    Optional<ProjectMember> existing = projectMemberRepository.findByProjectIdAndUserId(id, targetUser.getId());
    if (existing.isPresent()) {
      return ResponseEntity.badRequest().build();
    }

    ProjectMember member = projectMemberRepository.save(new ProjectMember(id, targetUser.getId(), request.role()));
    return ResponseEntity.ok(new ProjectMemberResponse(
      member.getId(),
      member.getProjectId(),
      member.getUserId(),
      targetUser.getEmail(),
      targetUser.getFullName(),
      member.getRole(),
      member.getCreatedAt().toString()
    ));
  }

  @DeleteMapping("/{id}/members/{userId}")
  public ResponseEntity<Void> removeMember(@PathVariable String id, @PathVariable String userId) {
    Optional<Project> projectOpt = projectRepository.findById(id);
    if (projectOpt.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    Project project = projectOpt.get();
    Optional<User> currentUserOpt = currentUser();
    if (currentUserOpt.isEmpty()) {
      return ResponseEntity.status(401).build();
    }
    User currentUser = currentUserOpt.get();
    Optional<OrganizationMember> membership = organizationMemberRepository.findByOrganizationIdAndUserId(project.getOrganizationId(), currentUser.getId());
    if (membership.isEmpty() ||
        (membership.get().getRole() != OrganizationMember.MemberRole.OWNER &&
         membership.get().getRole() != OrganizationMember.MemberRole.ADMIN)) {
      return ResponseEntity.status(403).build();
    }

    Optional<ProjectMember> memberOpt = projectMemberRepository.findByProjectIdAndUserId(id, userId);
    if (memberOpt.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    projectMemberRepository.delete(memberOpt.get());
    return ResponseEntity.noContent().build();
  }

  private String currentRole(String organizationId) {
    return currentUser()
      .flatMap(user -> organizationMemberRepository.findByOrganizationIdAndUserId(organizationId, user.getId())
        .map(member -> member.getRole().name()))
      .orElse("MEMBER");
  }

  private Optional<User> currentUser() {
    UserPrincipal principal = SecurityUtils.currentPrincipal().orElse(null);
    if (principal == null) return Optional.empty();
    return userRepository.findByEmail(principal.getEmail());
  }
}
