package com.devpilot.ai.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "ai_chat_messages")
public class AiChatMessage {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String userId;

  @Column(nullable = false)
  private String role; // user, assistant

  @Column(nullable = false, length = 4000)
  private String content;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public AiChatMessage() {}

  public AiChatMessage(String userId, String role, String content) {
    this.userId = userId;
    this.role = role;
    this.content = content;
  }

  public String getId() { return id; }
  public String getUserId() { return userId; }
  public String getRole() { return role; }
  public String getContent() { return content; }
  public Instant getCreatedAt() { return createdAt; }

  public void setUserId(String userId) { this.userId = userId; }
  public void setRole(String role) { this.role = role; }
  public void setContent(String content) { this.content = content; }
}
