package com.devpilot.organizations.controller;

import com.devpilot.auth.model.User;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.shared.util.SecurityUtils;
import com.devpilot.organizations.model.OrganizationMember;
import com.devpilot.organizations.model.Team;
import com.devpilot.organizations.model.TeamMember;
import com.devpilot.organizations.repository.OrganizationMemberRepository;
import com.devpilot.organizations.repository.OrganizationRepository;
import com.devpilot.organizations.repository.TeamMemberRepository;
import com.devpilot.organizations.repository.TeamRepository;
import com.devpilot.shared.dto.organization.AddTeamMemberRequest;
import com.devpilot.shared.dto.organization.CreateTeamRequest;
import com.devpilot.shared.dto.organization.TeamMemberResponse;
import com.devpilot.shared.dto.organization.TeamResponse;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@SuppressWarnings("null")
public class TeamController {

  private final TeamRepository teamRepository;
  private final TeamMemberRepository teamMemberRepository;
  private final OrganizationMemberRepository organizationMemberRepository;
  private final OrganizationRepository organizationRepository;
  private final UserRepository userRepository;

  public TeamController(
    TeamRepository teamRepository,
    TeamMemberRepository teamMemberRepository,
    OrganizationMemberRepository organizationMemberRepository,
    OrganizationRepository organizationRepository,
    UserRepository userRepository
  ) {
    this.teamRepository = teamRepository;
    this.teamMemberRepository = teamMemberRepository;
    this.organizationMemberRepository = organizationMemberRepository;
    this.organizationRepository = organizationRepository;
    this.userRepository = userRepository;
  }

  @GetMapping("/orgs/{orgId}/teams")
  public ResponseEntity<List<TeamResponse>> listTeams(@PathVariable String orgId) {
    if (!organizationRepository.existsById(orgId)) {
      return ResponseEntity.notFound().build();
    }
    List<TeamResponse> teams = teamRepository.findByOrganizationId(orgId).stream()
      .map(team -> new TeamResponse(team.getId(), team.getOrganizationId(), team.getName(), team.getDescription(), team.getCreatedAt().toString()))
      .toList();
    return ResponseEntity.ok(teams);
  }

  @PostMapping("/orgs/{orgId}/teams")
  public ResponseEntity<TeamResponse> createTeam(@PathVariable String orgId, @Valid @RequestBody CreateTeamRequest request) {
    if (!organizationRepository.existsById(orgId)) {
      return ResponseEntity.notFound().build();
    }
    Optional<User> userOpt = currentUser();
    if (userOpt.isEmpty()) {
      return ResponseEntity.status(401).build();
    }
    User user = userOpt.get();
    Optional<OrganizationMember> membership = organizationMemberRepository.findByOrganizationIdAndUserId(orgId, user.getId());
    if (membership.isEmpty() ||
        (membership.get().getRole() != OrganizationMember.MemberRole.OWNER &&
         membership.get().getRole() != OrganizationMember.MemberRole.ADMIN)) {
      return ResponseEntity.status(403).build();
    }

    Team team = teamRepository.save(new Team(orgId, request.name(), request.description()));
    // Add creator as LEAD
    teamMemberRepository.save(new TeamMember(team.getId(), user.getId(), "LEAD"));

    return ResponseEntity.ok(new TeamResponse(team.getId(), team.getOrganizationId(), team.getName(), team.getDescription(), team.getCreatedAt().toString()));
  }

  @GetMapping("/orgs/teams/{teamId}/members")
  public ResponseEntity<List<TeamMemberResponse>> listMembers(@PathVariable String teamId) {
    Optional<Team> teamOpt = teamRepository.findById(teamId);
    if (teamOpt.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    List<TeamMemberResponse> members = teamMemberRepository.findByTeamId(teamId).stream()
      .map(member -> {
        User u = userRepository.findById(member.getUserId()).orElse(null);
        return new TeamMemberResponse(
          member.getId(),
          member.getTeamId(),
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

  @PostMapping("/orgs/teams/{teamId}/members")
  public ResponseEntity<TeamMemberResponse> addMember(@PathVariable String teamId, @Valid @RequestBody AddTeamMemberRequest request) {
    Optional<Team> teamOpt = teamRepository.findById(teamId);
    if (teamOpt.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    Team team = teamOpt.get();
    Optional<User> userOpt = currentUser();
    if (userOpt.isEmpty()) {
      return ResponseEntity.status(401).build();
    }
    User user = userOpt.get();
    Optional<OrganizationMember> membership = organizationMemberRepository.findByOrganizationIdAndUserId(team.getOrganizationId(), user.getId());
    if (membership.isEmpty() ||
        (membership.get().getRole() != OrganizationMember.MemberRole.OWNER &&
         membership.get().getRole() != OrganizationMember.MemberRole.ADMIN)) {
      return ResponseEntity.status(403).build();
    }

    Optional<User> targetUserOpt = userRepository.findByEmail(request.email());
    if (targetUserOpt.isEmpty()) {
      return ResponseEntity.badRequest().build(); // User not found
    }
    User targetUser = targetUserOpt.get();

    Optional<TeamMember> existing = teamMemberRepository.findByTeamIdAndUserId(teamId, targetUser.getId());
    if (existing.isPresent()) {
      return ResponseEntity.badRequest().build(); // Already in team
    }

    TeamMember member = teamMemberRepository.save(new TeamMember(teamId, targetUser.getId(), request.role()));
    return ResponseEntity.ok(new TeamMemberResponse(
      member.getId(),
      member.getTeamId(),
      member.getUserId(),
      targetUser.getEmail(),
      targetUser.getFullName(),
      member.getRole(),
      member.getCreatedAt().toString()
    ));
  }

  @DeleteMapping("/orgs/teams/{teamId}/members/{userId}")
  public ResponseEntity<Void> removeMember(@PathVariable String teamId, @PathVariable String userId) {
    Optional<Team> teamOpt = teamRepository.findById(teamId);
    if (teamOpt.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    Team team = teamOpt.get();
    Optional<User> userOpt = currentUser();
    if (userOpt.isEmpty()) {
      return ResponseEntity.status(401).build();
    }
    User user = userOpt.get();
    Optional<OrganizationMember> membership = organizationMemberRepository.findByOrganizationIdAndUserId(team.getOrganizationId(), user.getId());
    if (membership.isEmpty() ||
        (membership.get().getRole() != OrganizationMember.MemberRole.OWNER &&
         membership.get().getRole() != OrganizationMember.MemberRole.ADMIN)) {
      return ResponseEntity.status(403).build();
    }

    Optional<TeamMember> memberOpt = teamMemberRepository.findByTeamIdAndUserId(teamId, userId);
    if (memberOpt.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    teamMemberRepository.delete(memberOpt.get());
    return ResponseEntity.noContent().build();
  }

  private Optional<User> currentUser() {
    UserPrincipal principal = SecurityUtils.currentPrincipal().orElse(null);
    if (principal == null) return Optional.empty();
    return userRepository.findByEmail(principal.getEmail());
  }
}
