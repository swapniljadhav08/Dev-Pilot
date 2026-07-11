package com.devpilot.notifications;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.any;

import com.devpilot.auth.repository.UserRepository;
import com.devpilot.notifications.model.Notification;
import com.devpilot.notifications.repository.NotificationRepository;
import com.devpilot.notifications.repository.NotificationSettingRepository;
import com.devpilot.notifications.service.NotificationService;
import org.junit.jupiter.api.Test;

class NotificationServiceTest {

  @Test
  void createsReadableNotificationsFromEvents() {
    NotificationRepository repository = mock(NotificationRepository.class);
    when(repository.save(any(Notification.class))).thenAnswer(invocation -> invocation.getArgument(0));

    NotificationService service = new NotificationService(repository, null, null);

    var notification = service.createWorkItemNotification("work-1", "Work item updated", "A work item moved to review");

    assertEquals("work-item-update", notification.getType());
    assertFalse(notification.isRead());
  }
}
