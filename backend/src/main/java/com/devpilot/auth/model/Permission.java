package com.devpilot.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "permissions", uniqueConstraints = @UniqueConstraint(columnNames = {"resource", "action"}))
public class Permission {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String resource; // PROJECT, WORKITEM, WIKI, REPOSITORY, SPRINT, ORGANIZATION

  @Column(nullable = false)
  private String action; // CREATE, READ, UPDATE, DELETE, MANAGE

  private String description;

  public Permission() {}

  public Permission(String resource, String action, String description) {
    this.resource = resource;
    this.action = action;
    this.description = description;
  }

  public String getId() { return id; }
  public String getResource() { return resource; }
  public String getAction() { return action; }
  public String getDescription() { return description; }

  public void setResource(String resource) { this.resource = resource; }
  public void setAction(String action) { this.action = action; }
  public void setDescription(String description) { this.description = description; }
}
