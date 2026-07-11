package com.devpilot.notifications.service;

import com.devpilot.auth.model.User;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.notifications.model.Notification;
import com.devpilot.notifications.model.NotificationSetting;
import com.devpilot.notifications.repository.NotificationRepository;
import com.devpilot.notifications.repository.NotificationSettingRepository;
import com.devpilot.shared.util.SecurityUtils;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@SuppressWarnings("null")
public class NotificationService {

  private final NotificationRepository notificationRepository;
  private final UserRepository userRepository;
  private final NotificationSettingRepository notificationSettingRepository;

  public NotificationService(
      NotificationRepository notificationRepository,
      UserRepository userRepository,
      NotificationSettingRepository notificationSettingRepository) {
    this.notificationRepository = notificationRepository;
    this.userRepository = userRepository;
    this.notificationSettingRepository = notificationSettingRepository;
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

  public Optional<User> currentUser() {
    UserPrincipal principal = SecurityUtils.currentPrincipal().orElse(null);
    if (principal == null) {
      return Optional.empty();
    }
    return userRepository.findByEmail(principal.getEmail());
  }

  public Optional<NotificationSetting> getSettingsForCurrentUser() {
    return currentUser().map(user -> notificationSettingRepository.findById(user.getId())
        .orElseGet(() -> new NotificationSetting(user.getId(), true, true)));
  }

  @Transactional
  public Optional<NotificationSetting> updateSettingsForCurrentUser(NotificationSetting request) {
    return currentUser().map(user -> {
      request.setUserId(user.getId());
      return notificationSettingRepository.save(request);
    });
  }
}
