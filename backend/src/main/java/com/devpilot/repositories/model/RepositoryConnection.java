package com.devpilot.repositories.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "repository_connections")
public class RepositoryConnection {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String ownerId;

  @Column(nullable = false)
  private String provider;

  @Column(nullable = false)
  private String accessToken;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  @Column(nullable = false)
  private Instant updatedAt = Instant.now();

  public RepositoryConnection() {}

  public RepositoryConnection(String ownerId, String provider, String accessToken) {
    this.ownerId = ownerId;
    this.provider = provider;
    this.accessToken = accessToken;
  }

  public String getId() { return id; }
  public String getOwnerId() { return ownerId; }
  public String getProvider() { return provider; }
  public String getAccessToken() { return accessToken; }
  public Instant getCreatedAt() { return createdAt; }
  public Instant getUpdatedAt() { return updatedAt; }

  public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
  public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
