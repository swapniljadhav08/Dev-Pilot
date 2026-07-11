package com.devpilot.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;

@Entity
@Table(name = "project_roles", uniqueConstraints = @UniqueConstraint(columnNames = {"userId", "projectId"}))
public class ProjectRole {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String userId;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = false)
  private String roleId;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public ProjectRole() {}

  public ProjectRole(String userId, String projectId, String roleId) {
    this.userId = userId;
    this.projectId = projectId;
    this.roleId = roleId;
  }

  public String getId() { return id; }
  public String getUserId() { return userId; }
  public String getProjectId() { return projectId; }
  public String getRoleId() { return roleId; }
  public Instant getCreatedAt() { return createdAt; }

  public void setUserId(String userId) { this.userId = userId; }
  public void setProjectId(String projectId) { this.projectId = projectId; }
  public void setRoleId(String roleId) { this.roleId = roleId; }
}
