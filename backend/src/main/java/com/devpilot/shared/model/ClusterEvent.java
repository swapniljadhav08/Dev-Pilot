package com.devpilot.shared.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "cluster_events", indexes = {
    @Index(name = "idx_ce_created", columnList = "created_at")
})
public class ClusterEvent {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(name = "event_type", nullable = false)
  private String eventType; // "NOTIFICATION" or "MESSAGE"

  @Column(name = "target", nullable = false)
  private String target; // userId or channelId

  @Column(name = "payload", nullable = false, length = 10000)
  private String payload; // JSON serialized string of the actual object

  @Column(name = "sender_node_id", nullable = false)
  private String senderNodeId;

  @Column(name = "created_at", nullable = false)
  private Instant createdAt = Instant.now();

  @Column(name = "expires_at", nullable = false)
  private Instant expiresAt = createdAt.plusSeconds(3600);

  public ClusterEvent() {}

  public ClusterEvent(String eventType, String target, String payload, String senderNodeId) {
    this.eventType = eventType;
    this.target = target;
    this.payload = payload;
    this.senderNodeId = senderNodeId;
    this.createdAt = Instant.now();
    this.expiresAt = this.createdAt.plusSeconds(3600);
  }

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }

  public String getEventType() { return eventType; }
  public void setEventType(String eventType) { this.eventType = eventType; }

  public String getTarget() { return target; }
  public void setTarget(String target) { this.target = target; }

  public String getPayload() { return payload; }
  public void setPayload(String payload) { this.payload = payload; }

  public String getSenderNodeId() { return senderNodeId; }
  public void setSenderNodeId(String senderNodeId) { this.senderNodeId = senderNodeId; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

  public Instant getExpiresAt() { return expiresAt; }
  public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
}
