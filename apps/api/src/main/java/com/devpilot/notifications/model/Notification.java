package com.devpilot.notifications.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "notifications")
public class Notification {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String recipientId;

  @Column(nullable = false)
  private String type;

  @Column(nullable = false)
  private String title;

  @Column(nullable = false)
  private String message;

  @Column(nullable = false)
  private boolean read = false;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Notification() {}

  public Notification(String recipientId, String type, String title, String message) {
    this.recipientId = recipientId;
    this.type = type;
    this.title = title;
    this.message = message;
  }

  public String getId() { return id; }
  public String getRecipientId() { return recipientId; }
  public String getType() { return type; }
  public String getTitle() { return title; }
  public String getMessage() { return message; }
  public boolean isRead() { return read; }
  public Instant getCreatedAt() { return createdAt; }

  public void markRead() { this.read = true; }
}
