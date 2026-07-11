package com.devpilot.docs.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "doc_pages")
public class DocPage {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String title;

  @Column(nullable = false, length = 10000)
  private String content;

  @Column(nullable = true)
  private String parentId;

  @Column(nullable = false)
  private String projectId;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  @Column(nullable = false)
  private Instant updatedAt = Instant.now();

  public DocPage() {}

  public DocPage(String title, String content, String parentId, String projectId) {
    this.title = title;
    this.content = content;
    this.parentId = parentId;
    this.projectId = projectId;
  }

  public String getId() { return id; }
  public String getTitle() { return title; }
  public String getContent() { return content; }
  public String getParentId() { return parentId; }
  public String getProjectId() { return projectId; }
  public Instant getCreatedAt() { return createdAt; }
  public Instant getUpdatedAt() { return updatedAt; }

  public void setTitle(String title) { this.title = title; }
  public void setContent(String content) { this.content = content; }
  public void setParentId(String parentId) { this.parentId = parentId; }
  public void setProjectId(String projectId) { this.projectId = projectId; }
  public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
