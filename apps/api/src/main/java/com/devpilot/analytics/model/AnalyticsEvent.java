package com.devpilot.analytics.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "analytics_events")
public class AnalyticsEvent {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String eventType;

  @Column(nullable = false)
  private String entityType;

  private String entityId;
  private String actorId;
  private String metadata;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public AnalyticsEvent() {}

  public AnalyticsEvent(String eventType, String entityType, String entityId, String actorId, String metadata) {
    this.eventType = eventType;
    this.entityType = entityType;
    this.entityId = entityId;
    this.actorId = actorId;
    this.metadata = metadata;
  }

  public String getId() { return id; }
  public String getEventType() { return eventType; }
  public String getEntityType() { return entityType; }
  public String getEntityId() { return entityId; }
  public String getActorId() { return actorId; }
  public String getMetadata() { return metadata; }
  public Instant getCreatedAt() { return createdAt; }
}
