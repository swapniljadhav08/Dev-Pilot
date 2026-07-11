package com.devpilot.organizations.controller;

import com.devpilot.auth.model.User;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.shared.util.SecurityUtils;
import com.devpilot.organizations.model.Organization;
import com.devpilot.organizations.model.OrganizationMember;
import com.devpilot.organizations.repository.OrganizationMemberRepository;
import com.devpilot.organizations.repository.OrganizationRepository;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.shared.dto.organization.CreateOrganizationRequest;
import com.devpilot.shared.dto.organization.OrganizationDetailResponse;
import com.devpilot.shared.dto.organization.OrganizationResponse;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orgs")
@SuppressWarnings("null")
public class OrganizationController {

  private final OrganizationRepository organizationRepository;
  private final OrganizationMemberRepository organizationMemberRepository;
  private final UserRepository userRepository;
  private final ProjectRepository projectRepository;

  public OrganizationController(
    OrganizationRepository organizationRepository,
    OrganizationMemberRepository organizationMemberRepository,
    UserRepository userRepository,
    ProjectRepository projectRepository
  ) {
    this.organizationRepository = organizationRepository;
    this.organizationMemberRepository = organizationMemberRepository;
    this.userRepository = userRepository;
    this.projectRepository = projectRepository;
  }

  @GetMapping
  public List<OrganizationResponse> list() {
    return organizationRepository.findAll().stream()
      .map(org -> new OrganizationResponse(org.getId(), org.getName(), org.getSlug()))
      .toList();
  }

  @GetMapping("/{id}")
  public ResponseEntity<OrganizationDetailResponse> detail(@PathVariable String id) {
    return organizationRepository.findById(id)
      .map(org -> {
        Optional<OrganizationMember> membership = currentMembership(org.getId());
        return ResponseEntity.ok(new OrganizationDetailResponse(
          org.getId(),
          org.getName(),
          org.getSlug(),
          membership.map(member -> member.getRole().name()).orElse("MEMBER"),
          organizationMemberRepository.findByOrganizationId(org.getId()).size(),
          projectRepository.findByOrganizationId(org.getId()).size()
        ));
      })
      .orElseGet(() -> ResponseEntity.notFound().build());
  }

  @PostMapping
  public ResponseEntity<OrganizationResponse> create(@Valid @RequestBody CreateOrganizationRequest request) {
    Organization organization = organizationRepository.save(new Organization(request.name(), request.slug()));
    currentUser().ifPresent(user -> organizationMemberRepository.save(new OrganizationMember(organization.getId(), user.getId(), OrganizationMember.MemberRole.OWNER)));
    return ResponseEntity.ok(new OrganizationResponse(organization.getId(), organization.getName(), organization.getSlug()));
  }

  private Optional<OrganizationMember> currentMembership(String organizationId) {
    return currentUser().flatMap(user -> organizationMemberRepository.findByOrganizationIdAndUserId(organizationId, user.getId()));
  }

  private Optional<User> currentUser() {
    UserPrincipal principal = SecurityUtils.currentPrincipal().orElse(null);
    if (principal == null) return Optional.empty();
    return userRepository.findByEmail(principal.getEmail());
  }
}
