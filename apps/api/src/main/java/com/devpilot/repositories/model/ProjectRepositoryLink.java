package com.devpilot.repositories.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "project_repository_links")
public class ProjectRepositoryLink {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = false)
  private String repositoryId;

  @Column(nullable = false)
  private String owner;

  @Column(nullable = false)
  private String name;

  @Column(nullable = false)
  private String provider = "github";

  @Column(nullable = false)
  private String syncStatus = "idle";

  private String lastError;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  @Column(nullable = false)
  private Instant updatedAt = Instant.now();

  public ProjectRepositoryLink() {}

  public ProjectRepositoryLink(String projectId, String repositoryId, String owner, String name) {
    this.projectId = projectId;
    this.repositoryId = repositoryId;
    this.owner = owner;
    this.name = name;
  }

  public String getId() { return id; }
  public String getProjectId() { return projectId; }
  public String getRepositoryId() { return repositoryId; }
  public String getOwner() { return owner; }
  public String getName() { return name; }
  public String getProvider() { return provider; }
  public String getSyncStatus() { return syncStatus; }
  public String getLastError() { return lastError; }
  public Instant getCreatedAt() { return createdAt; }
  public Instant getUpdatedAt() { return updatedAt; }

  public void setSyncStatus(String syncStatus) { this.syncStatus = syncStatus; }
  public void setLastError(String lastError) { this.lastError = lastError; }
  public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
