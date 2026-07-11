package com.devpilot.projects.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "sprints")
public class Sprint {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = false)
  private String name;

  @Column(nullable = false)
  private String status = "FUTURE"; // FUTURE, ACTIVE, COMPLETED

  private Instant startDate;
  private Instant endDate;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Sprint() {}

  public Sprint(String projectId, String name, String status, Instant startDate, Instant endDate) {
    this.projectId = projectId;
    this.name = name;
    this.status = status;
    this.startDate = startDate;
    this.endDate = endDate;
  }

  public String getId() { return id; }
  public String getProjectId() { return projectId; }
  public String getName() { return name; }
  public String getStatus() { return status; }
  public Instant getStartDate() { return startDate; }
  public Instant getEndDate() { return endDate; }
  public Instant getCreatedAt() { return createdAt; }

  public void setProjectId(String projectId) { this.projectId = projectId; }
  public void setName(String name) { this.name = name; }
  public void setStatus(String status) { this.status = status; }
  public void setStartDate(Instant startDate) { this.startDate = startDate; }
  public void setEndDate(Instant endDate) { this.endDate = endDate; }
}
