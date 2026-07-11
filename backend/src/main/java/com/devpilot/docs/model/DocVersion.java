package com.devpilot.docs.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "doc_versions")
public class DocVersion {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String pageId;

  @Column(nullable = false, length = 10000)
  private String content;

  @Column(nullable = false)
  private int versionNumber;

  @Column(nullable = false)
  private String authorEmail;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public DocVersion() {}

  public DocVersion(String pageId, String content, int versionNumber, String authorEmail) {
    this.pageId = pageId;
    this.content = content;
    this.versionNumber = versionNumber;
    this.authorEmail = authorEmail;
  }

  public String getId() { return id; }
  public String getPageId() { return pageId; }
  public String getContent() { return content; }
  public int getVersionNumber() { return versionNumber; }
  public String getAuthorEmail() { return authorEmail; }
  public Instant getCreatedAt() { return createdAt; }

  public void setPageId(String pageId) { this.pageId = pageId; }
  public void setContent(String content) { this.content = content; }
  public void setVersionNumber(int versionNumber) { this.versionNumber = versionNumber; }
  public void setAuthorEmail(String authorEmail) { this.authorEmail = authorEmail; }
}
