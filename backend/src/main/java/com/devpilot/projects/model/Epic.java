package com.devpilot.projects.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "epics")
public class Epic {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = false)
  private String name;

  private String description;

  @Column(nullable = false)
  private String status = "TODO"; // TODO, IN_PROGRESS, DONE

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Epic() {}

  public Epic(String projectId, String name, String description, String status) {
    this.projectId = projectId;
    this.name = name;
    this.description = description;
    this.status = status;
  }

  public String getId() { return id; }
  public String getProjectId() { return projectId; }
  public String getName() { return name; }
  public String getDescription() { return description; }
  public String getStatus() { return status; }
  public Instant getCreatedAt() { return createdAt; }

  public void setProjectId(String projectId) { this.projectId = projectId; }
  public void setName(String name) { this.name = name; }
  public void setDescription(String description) { this.description = description; }
  public void setStatus(String status) { this.status = status; }
}
