package com.devpilot.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "roles")
public class Role {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false, unique = true)
  private String name;

  private String description;

  @Column(nullable = false)
  private boolean systemRole = false;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Role() {}

  public Role(String name, String description, boolean systemRole) {
    this.name = name;
    this.description = description;
    this.systemRole = systemRole;
  }

  public String getId() { return id; }
  public String getName() { return name; }
  public String getDescription() { return description; }
  public boolean isSystemRole() { return systemRole; }
  public Instant getCreatedAt() { return createdAt; }

  public void setName(String name) { this.name = name; }
  public void setDescription(String description) { this.description = description; }
  public void setSystemRole(boolean systemRole) { this.systemRole = systemRole; }
}
