package com.devpilot.collaboration.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "messages")
public class Message {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String channelId;

  @Column(nullable = false)
  private String senderEmail;

  @Column(nullable = false, length = 1000)
  private String content;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public Message() {}

  public Message(String channelId, String senderEmail, String content) {
    this.channelId = channelId;
    this.senderEmail = senderEmail;
    this.content = content;
  }

  public String getId() { return id; }
  public String getChannelId() { return channelId; }
  public String getSenderEmail() { return senderEmail; }
  public String getContent() { return content; }
  public Instant getCreatedAt() { return createdAt; }

  public void setChannelId(String channelId) { this.channelId = channelId; }
  public void setSenderEmail(String senderEmail) { this.senderEmail = senderEmail; }
  public void setContent(String content) { this.content = content; }
}
