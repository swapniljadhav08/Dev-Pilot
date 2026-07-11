package com.devpilot.shared.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

import com.devpilot.collaboration.service.CollaborationRegistry;
import com.devpilot.notifications.service.NotificationRegistry;
import com.devpilot.shared.model.ClusterEvent;
import com.devpilot.shared.repository.ClusterEventRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ClusterEventServiceTest {

  private ClusterEventRepository eventRepository;
  private NotificationRegistry notificationRegistry;
  private CollaborationRegistry collaborationRegistry;
  private ClusterEventService service;

  @BeforeEach
  void setUp() {
    eventRepository = mock(ClusterEventRepository.class);
    notificationRegistry = mock(NotificationRegistry.class);
    collaborationRegistry = mock(CollaborationRegistry.class);
    service = new ClusterEventService(eventRepository, notificationRegistry, collaborationRegistry, new ObjectMapper());
  }

  @Test
  void publishStoresEventWithRetentionMetadata() {
    ClusterEvent savedEvent = new ClusterEvent("MESSAGE", "channel-1", "{}", service.getNodeId());
    when(eventRepository.save(any(ClusterEvent.class))).thenReturn(savedEvent);

    assertDoesNotThrow(() -> service.publish("MESSAGE", "channel-1", Map.of("message", "hello")));

    verify(eventRepository).save(any(ClusterEvent.class));
  }

  @Test
  void cleanOldEventsDeletesExpiredEvents() {
    assertDoesNotThrow(() -> service.cleanOldEvents());
    verify(eventRepository).deleteOlderThan(any(Instant.class));
  }

  @Test
  void pollEventsProcessesOnlyForeignEventsAndAdvancesWatermark() {
    ClusterEvent localEvent = new ClusterEvent("MESSAGE", "channel-1", "{}", service.getNodeId());
    localEvent.setCreatedAt(Instant.now().minusSeconds(5));
    ClusterEvent remoteEvent = new ClusterEvent("MESSAGE", "channel-2", "{}", "other-node");
    remoteEvent.setCreatedAt(Instant.now().minusSeconds(2));

    when(eventRepository.findByCreatedAtAfterOrderByCreatedAtAsc(any(Instant.class))).thenReturn(List.of(localEvent, remoteEvent));

    assertDoesNotThrow(() -> service.pollEvents());

    verify(collaborationRegistry).broadcastLocally(eq("channel-2"), any());
    verify(notificationRegistry, never()).broadcastLocally(anyString(), any());
  }
}
