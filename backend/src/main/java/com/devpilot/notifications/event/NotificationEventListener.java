package com.devpilot.notifications.event;

import com.devpilot.notifications.model.Notification;
import com.devpilot.notifications.model.NotificationSetting;
import com.devpilot.notifications.repository.NotificationRepository;
import com.devpilot.notifications.repository.NotificationSettingRepository;
import com.devpilot.notifications.service.NotificationRegistry;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@SuppressWarnings("null")
public class NotificationEventListener {

  private final NotificationRepository notificationRepository;
  private final NotificationSettingRepository notificationSettingRepository;
  private final NotificationRegistry notificationRegistry;

  public NotificationEventListener(
    NotificationRepository notificationRepository,
    NotificationSettingRepository notificationSettingRepository,
    NotificationRegistry notificationRegistry
  ) {
    this.notificationRepository = notificationRepository;
    this.notificationSettingRepository = notificationSettingRepository;
    this.notificationRegistry = notificationRegistry;
  }

  @EventListener
  public void onNotification(NotificationEvent event) {
    String userId = event.getRecipientId();
    NotificationSetting setting = notificationSettingRepository.findById(userId)
        .orElseGet(() -> new NotificationSetting(userId, true, true));

    if (setting.isInAppEnabled()) {
      Notification saved = notificationRepository.save(
        new Notification(userId, event.getType(), event.getTitle(), event.getMessage())
      );
      notificationRegistry.broadcast(userId, saved);
    }

    if (setting.isEmailEnabled()) {
      System.out.println("----------------------------------------");
      System.out.println("DISPATCHING EMAIL NOTIFICATION via SMTP Client");
      System.out.println("To: User ID (" + userId + ")");
      System.out.println("Subject: " + event.getTitle());
      System.out.println("Body: " + event.getMessage());
      System.out.println("----------------------------------------");
    }
  }
}
