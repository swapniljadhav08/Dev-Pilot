package com.devpilot.workitems.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "work_item_comments")
public class WorkItemComment {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String workItemId;

  @Column(nullable = false)
  private String authorId;

  @Column(nullable = false, length = 4000)
  private String content;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public WorkItemComment() {}

  public WorkItemComment(String workItemId, String authorId, String content) {
    this.workItemId = workItemId;
    this.authorId = authorId;
    this.content = content;
  }

  public String getId() { return id; }
  public String getWorkItemId() { return workItemId; }
  public String getAuthorId() { return authorId; }
  public String getContent() { return content; }
  public Instant getCreatedAt() { return createdAt; }
}
