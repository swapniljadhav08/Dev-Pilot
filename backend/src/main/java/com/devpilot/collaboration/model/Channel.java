package com.devpilot.collaboration.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "channels")
public class Channel {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String name;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = true)
  private String description;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Channel() {}

  public Channel(String name, String projectId, String description) {
    this.name = name;
    this.projectId = projectId;
    this.description = description;
  }

  public String getId() { return id; }
  public String getName() { return name; }
  public String getProjectId() { return projectId; }
  public String getDescription() { return description; }
  public Instant getCreatedAt() { return createdAt; }

  public void setName(String name) { this.name = name; }
  public void setProjectId(String projectId) { this.projectId = projectId; }
  public void setDescription(String description) { this.description = description; }
}
