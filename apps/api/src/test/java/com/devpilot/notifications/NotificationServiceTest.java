package com.devpilot.notifications;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import com.devpilot.notifications.service.NotificationService;
import org.junit.jupiter.api.Test;

class NotificationServiceTest {

  @Test
  void createsReadableNotificationsFromEvents() {
    NotificationService service = new NotificationService(null);

    var notification = service.createWorkItemNotification("work-1", "Work item updated", "A work item moved to review");

    assertEquals("work-item-update", notification.getType());
    assertFalse(notification.isRead());
  }
}
