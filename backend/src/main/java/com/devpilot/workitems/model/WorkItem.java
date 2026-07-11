package com.devpilot.workitems.model;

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
  name = "work_items",
  indexes = {
    @Index(name = "idx_work_items_project_id", columnList = "projectId"),
    @Index(name = "idx_work_items_status", columnList = "status")
  }
)
public class WorkItem {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = false)
  private String title;

  @Column(length = 4000)
  private String description;

  @Column(nullable = false)
  private String type;

  @Column(nullable = false)
  private String status;

  @Column(nullable = false)
  private String priority;

  @Column(nullable = false)
  private String createdBy;

  private String sprintId;
  private String epicId;
  private Integer storyPoints;
  private Instant dueDate;
  private String assigneeId;
  private String bugSeverity;

  @Column(length = 4000)
  private String bugReproductionSteps;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  @Column(nullable = false)
  private Instant updatedAt = Instant.now();

  public WorkItem() {}

  public WorkItem(String projectId, String title, String description, String type, String status, String priority, String createdBy) {
    this.projectId = projectId;
    this.title = title;
    this.description = description;
    this.type = type;
    this.status = status;
    this.priority = priority;
    this.createdBy = createdBy;
  }

  public String getId() { return id; }
  public String getProjectId() { return projectId; }
  public String getTitle() { return title; }
  public String getDescription() { return description; }
  public String getType() { return type; }
  public String getStatus() { return status; }
  public String getPriority() { return priority; }
  public String getCreatedBy() { return createdBy; }
  public String getSprintId() { return sprintId; }
  public String getEpicId() { return epicId; }
  public Integer getStoryPoints() { return storyPoints; }
  public Instant getDueDate() { return dueDate; }
  public String getAssigneeId() { return assigneeId; }
  public String getBugSeverity() { return bugSeverity; }
  public String getBugReproductionSteps() { return bugReproductionSteps; }
  public Instant getCreatedAt() { return createdAt; }
  public Instant getUpdatedAt() { return updatedAt; }

  public void setProjectId(String projectId) { this.projectId = projectId; }
  public void setTitle(String title) { this.title = title; }
  public void setDescription(String description) { this.description = description; }
  public void setType(String type) { this.type = type; }
  public void setStatus(String status) { this.status = status; }
  public void setPriority(String priority) { this.priority = priority; }
  public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
  public void setSprintId(String sprintId) { this.sprintId = sprintId; }
  public void setEpicId(String epicId) { this.epicId = epicId; }
  public void setStoryPoints(Integer storyPoints) { this.storyPoints = storyPoints; }
  public void setDueDate(Instant dueDate) { this.dueDate = dueDate; }
  public void setAssigneeId(String assigneeId) { this.assigneeId = assigneeId; }
  public void setBugSeverity(String bugSeverity) { this.bugSeverity = bugSeverity; }
  public void setBugReproductionSteps(String bugReproductionSteps) { this.bugReproductionSteps = bugReproductionSteps; }
  public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
