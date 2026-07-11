package com.devpilot.organizations.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "organizations")
public class Organization {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String name;

  private String slug;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Organization() {}

  public Organization(String name, String slug) {
    this.name = name;
    this.slug = slug;
  }

  public String getId() { return id; }
  public String getName() { return name; }
  public String getSlug() { return slug; }
  public Instant getCreatedAt() { return createdAt; }

  public void setName(String name) { this.name = name; }
  public void setSlug(String slug) { this.slug = slug; }
}
