package com.devpilot.shared.service;

import com.devpilot.collaboration.model.Message;
import com.devpilot.collaboration.service.CollaborationRegistry;
import com.devpilot.notifications.model.Notification;
import com.devpilot.notifications.service.NotificationRegistry;
import com.devpilot.shared.model.ClusterEvent;
import com.devpilot.shared.repository.ClusterEventRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Enterprise Pub-Sub mechanism for propagating events in clustered deployments.
 * Synchronizes notifications and chat messages across multiple application nodes
 * using a shared database event table.
 */
@Service
public class ClusterEventService {

  private static final Logger log = LoggerFactory.getLogger(ClusterEventService.class);

  private final ClusterEventRepository eventRepository;
  private final NotificationRegistry notificationRegistry;
  private final CollaborationRegistry collaborationRegistry;
  private final ObjectMapper objectMapper;
  private final String nodeId;

  private Instant lastCheckedTime = Instant.now();

  public ClusterEventService(
      ClusterEventRepository eventRepository,
      NotificationRegistry notificationRegistry,
      CollaborationRegistry collaborationRegistry,
      ObjectMapper objectMapper) {
    this.eventRepository = eventRepository;
    this.notificationRegistry = notificationRegistry;
    this.collaborationRegistry = collaborationRegistry;
    this.objectMapper = objectMapper;
    this.nodeId = UUID.randomUUID().toString();
    log.info("Initialized ClusterNodeId: {}", nodeId);
  }

  public String getNodeId() { return nodeId; }

  /**
   * Publishes an event to the database to be picked up by other nodes.
   */
  public void publish(String eventType, String target, Object payload) {
    try {
      String jsonPayload = objectMapper.writeValueAsString(payload);
      ClusterEvent event = new ClusterEvent(eventType, target, jsonPayload, nodeId);
      eventRepository.save(event);
      log.debug("Published cluster event [type={}, target={}]", eventType, target);
    } catch (Exception e) {
      log.error("Failed to publish cluster event: {}", e.getMessage(), e);
    }
  }

  /**
   * Polls the database every second for new events published by other nodes.
   */
  @Scheduled(fixedDelay = 1000)
  public void pollEvents() {
    Instant checkStart = Instant.now();
    try {
      List<ClusterEvent> events = eventRepository.findByCreatedAtAfterOrderByCreatedAtAsc(lastCheckedTime);
      for (ClusterEvent event : events) {
        // Only process events that originated from other nodes
        if (!nodeId.equals(event.getSenderNodeId())) {
          dispatchLocally(event);
        }
        // Update watermark
        if (event.getCreatedAt().isAfter(lastCheckedTime)) {
          lastCheckedTime = event.getCreatedAt();
        }
      }
    } catch (Exception e) {
      log.error("Error polling cluster events: {}", e.getMessage());
    } finally {
      // Ensure we don't skip time gaps due to processing delay
      if (lastCheckedTime.isBefore(checkStart)) {
        // Only progress the watermark if no newer events were found
        lastCheckedTime = checkStart.minusMillis(100);
      }
    }
  }

  /**
   * Cleans up events only after they expire from the retention window.
   * This avoids race conditions in clustered deployments where a node may still need
   * the event for fan-out after another node has already read it.
   */
  @Scheduled(fixedDelay = 60000) // Every 1 minute
  public void cleanOldEvents() {
    try {
      Instant threshold = Instant.now();
      eventRepository.deleteOlderThan(threshold);
      log.trace("Cleaned cluster events that have passed their retention window");
    } catch (Exception e) {
      log.error("Error cleaning old cluster events", e);
    }
  }

  private void dispatchLocally(ClusterEvent event) {
    log.debug("Cluster Dispatch: type={}, target={}", event.getEventType(), event.getTarget());
    try {
      if ("NOTIFICATION".equalsIgnoreCase(event.getEventType())) {
        Notification notification = objectMapper.readValue(event.getPayload(), Notification.class);
        notificationRegistry.broadcastLocally(event.getTarget(), notification);
      } else if ("MESSAGE".equalsIgnoreCase(event.getEventType())) {
        Message message = objectMapper.readValue(event.getPayload(), Message.class);
        collaborationRegistry.broadcastLocally(event.getTarget(), message);
      }
    } catch (Exception e) {
      log.error("Failed to dispatch cluster event [type={}, target={}]: {}",
          event.getEventType(), event.getTarget(), e.getMessage());
    }
  }
}
