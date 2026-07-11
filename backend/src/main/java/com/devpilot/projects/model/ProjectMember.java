package com.devpilot.projects.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "project_members")
public class ProjectMember {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = false)
  private String userId;

  @Column(nullable = false)
  private String role = "DEVELOPER";

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public ProjectMember() {}

  public ProjectMember(String projectId, String userId, String role) {
    this.projectId = projectId;
    this.userId = userId;
    this.role = role;
  }

  public String getId() { return id; }
  public String getProjectId() { return projectId; }
  public String getUserId() { return userId; }
  public String getRole() { return role; }
  public Instant getCreatedAt() { return createdAt; }

  public void setProjectId(String projectId) { this.projectId = projectId; }
  public void setUserId(String userId) { this.userId = userId; }
  public void setRole(String role) { this.role = role; }
}
