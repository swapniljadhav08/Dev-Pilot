package com.devpilot.projects.controller;

import com.devpilot.auth.model.User;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.organizations.model.Organization;
import com.devpilot.organizations.repository.OrganizationRepository;
import com.devpilot.projects.model.Project;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.shared.dto.project.CreateProjectRequest;
import com.devpilot.shared.dto.project.ProjectDetailResponse;
import com.devpilot.shared.dto.project.ProjectListItemResponse;
import com.devpilot.shared.dto.project.ProjectResponse;
import jakarta.validation.Valid;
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
@RequestMapping("/api/projects")
public class ProjectController {

  private final ProjectRepository projectRepository;
  private final OrganizationRepository organizationRepository;
  private final UserRepository userRepository;

  public ProjectController(ProjectRepository projectRepository, OrganizationRepository organizationRepository, UserRepository userRepository) {
    this.projectRepository = projectRepository;
    this.organizationRepository = organizationRepository;
    this.userRepository = userRepository;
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
    Project project = projectRepository.save(new Project(request.name(), request.description(), request.organizationId()));
    return ResponseEntity.ok(new ProjectResponse(project.getId(), project.getName(), project.getDescription(), project.getOrganizationId()));
  }

  private String currentRole(String organizationId) {
    return currentUser().flatMap(user -> organizationRepository.findById(organizationId).isPresent() ? Optional.of("MEMBER") : Optional.<String>empty()).orElse("MEMBER");
  }

  private Optional<User> currentUser() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || authentication.getName() == null) {
      return Optional.empty();
    }
    return userRepository.findByEmail(authentication.getName());
  }
}
