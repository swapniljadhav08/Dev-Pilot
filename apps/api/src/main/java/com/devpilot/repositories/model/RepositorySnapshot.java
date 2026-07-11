package com.devpilot.repositories.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "repository_snapshots")
public class RepositorySnapshot {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String repositoryLinkId;

  private String defaultBranch;
  private String latestCommitSha;
  private String latestCommitMessage;
  private Integer openPullRequests;
  private Integer contributors;
  private Integer releases;
  private String lastSyncedAt;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public RepositorySnapshot() {}

  public RepositorySnapshot(String repositoryLinkId) {
    this.repositoryLinkId = repositoryLinkId;
  }

  public String getId() { return id; }
  public String getRepositoryLinkId() { return repositoryLinkId; }
  public String getDefaultBranch() { return defaultBranch; }
  public String getLatestCommitSha() { return latestCommitSha; }
  public String getLatestCommitMessage() { return latestCommitMessage; }
  public Integer getOpenPullRequests() { return openPullRequests; }
  public Integer getContributors() { return contributors; }
  public Integer getReleases() { return releases; }
  public String getLastSyncedAt() { return lastSyncedAt; }
  public Instant getCreatedAt() { return createdAt; }

  public void setDefaultBranch(String defaultBranch) { this.defaultBranch = defaultBranch; }
  public void setLatestCommitSha(String latestCommitSha) { this.latestCommitSha = latestCommitSha; }
  public void setLatestCommitMessage(String latestCommitMessage) { this.latestCommitMessage = latestCommitMessage; }
  public void setOpenPullRequests(Integer openPullRequests) { this.openPullRequests = openPullRequests; }
  public void setContributors(Integer contributors) { this.contributors = contributors; }
  public void setReleases(Integer releases) { this.releases = releases; }
  public void setLastSyncedAt(String lastSyncedAt) { this.lastSyncedAt = lastSyncedAt; }
}
