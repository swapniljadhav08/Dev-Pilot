package com.devpilot.workitems.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "work_item_activity")
public class WorkItemActivity {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String workItemId;

  @Column(nullable = false)
  private String message;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public WorkItemActivity() {}

  public WorkItemActivity(String workItemId, String message) {
    this.workItemId = workItemId;
    this.message = message;
  }

  public String getId() { return id; }
  public String getWorkItemId() { return workItemId; }
  public String getMessage() { return message; }
  public Instant getCreatedAt() { return createdAt; }
}
