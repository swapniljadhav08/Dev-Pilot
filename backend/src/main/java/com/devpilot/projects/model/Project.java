package com.devpilot.projects.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(
  name = "projects",
  indexes = {
    @Index(name = "idx_projects_org_id", columnList = "organizationId")
  }
)
public class Project {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String name;

  private String description;

  @Column(nullable = false)
  private String organizationId;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Project() {}

  public Project(String name, String description, String organizationId) {
    this.name = name;
    this.description = description;
    this.organizationId = organizationId;
  }

  public String getId() { return id; }
  public String getName() { return name; }
  public String getDescription() { return description; }
  public String getOrganizationId() { return organizationId; }
  public Instant getCreatedAt() { return createdAt; }

  public void setName(String name) { this.name = name; }
  public void setDescription(String description) { this.description = description; }
  public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }
}
