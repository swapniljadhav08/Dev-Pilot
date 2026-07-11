package com.devpilot.organizations.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "team_members")
public class TeamMember {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String teamId;

  @Column(nullable = false)
  private String userId;

  @Column(nullable = false)
  private String role = "MEMBER";

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public TeamMember() {}

  public TeamMember(String teamId, String userId, String role) {
    this.teamId = teamId;
    this.userId = userId;
    this.role = role;
  }

  public String getId() { return id; }
  public String getTeamId() { return teamId; }
  public String getUserId() { return userId; }
  public String getRole() { return role; }
  public Instant getCreatedAt() { return createdAt; }

  public void setTeamId(String teamId) { this.teamId = teamId; }
  public void setUserId(String userId) { this.userId = userId; }
  public void setRole(String role) { this.role = role; }
}
