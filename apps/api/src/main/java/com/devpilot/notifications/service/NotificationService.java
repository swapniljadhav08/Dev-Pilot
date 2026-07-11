package com.devpilot.notifications.service;

import com.devpilot.notifications.model.Notification;
import com.devpilot.notifications.repository.NotificationRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

  private final NotificationRepository notificationRepository;

  public NotificationService(NotificationRepository notificationRepository) {
    this.notificationRepository = notificationRepository;
  }

  public Notification createWorkItemNotification(String recipientId, String title, String message) {
    return notificationRepository.save(new Notification(recipientId, "work-item-update", title, message));
  }

  public Notification createRepositoryNotification(String recipientId, String title, String message) {
    return notificationRepository.save(new Notification(recipientId, "repository-sync", title, message));
  }

  public Notification createDocsNotification(String recipientId, String title, String message) {
    return notificationRepository.save(new Notification(recipientId, "docs-generated", title, message));
  }

  public List<Notification> listForRecipient(String recipientId) {
    return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(recipientId);
  }

  public long unreadCount(String recipientId) {
    return notificationRepository.countByRecipientIdAndReadFalse(recipientId);
  }

  public Notification markAsRead(String notificationId) {
    Notification notification = notificationRepository.findById(notificationId).orElseThrow();
    notification.markRead();
    return notificationRepository.save(notification);
  }
}
