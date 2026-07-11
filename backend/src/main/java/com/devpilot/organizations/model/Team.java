package com.devpilot.organizations.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "teams")
public class Team {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String organizationId;

  @Column(nullable = false)
  private String name;

  private String description;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Team() {}

  public Team(String organizationId, String name, String description) {
    this.organizationId = organizationId;
    this.name = name;
    this.description = description;
  }

  public String getId() { return id; }
  public String getOrganizationId() { return organizationId; }
  public String getName() { return name; }
  public String getDescription() { return description; }
  public Instant getCreatedAt() { return createdAt; }

  public void setOrganizationId(String organizationId) { this.organizationId = organizationId; }
  public void setName(String name) { this.name = name; }
  public void setDescription(String description) { this.description = description; }
}
