package com.devpilot.notifications.controller;

import com.devpilot.auth.model.User;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.notifications.model.Notification;
import com.devpilot.notifications.service.NotificationService;
import com.devpilot.shared.dto.notification.NotificationResponse;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

  private final NotificationService notificationService;
  private final UserRepository userRepository;

  public NotificationController(NotificationService notificationService, UserRepository userRepository) {
    this.notificationService = notificationService;
    this.userRepository = userRepository;
  }

  @GetMapping
  public List<NotificationResponse> list() {
    return currentUser().map(user -> notificationService.listForRecipient(user.getId()).stream()
      .map(notification -> new NotificationResponse(notification.getId(), notification.getType(), notification.getTitle(), notification.getMessage(), notification.isRead(), notification.getCreatedAt()))
      .toList()).orElse(List.of());
  }

  @GetMapping("/unread-count")
  public ResponseEntity<Long> unreadCount() {
    return currentUser().map(user -> ResponseEntity.ok(notificationService.unreadCount(user.getId()))).orElseGet(() -> ResponseEntity.ok(0L));
  }

  @PostMapping("/{id}/read")
  public ResponseEntity<NotificationResponse> markRead(@PathVariable String id) {
    Notification notification = notificationService.markAsRead(id);
    return ResponseEntity.ok(new NotificationResponse(notification.getId(), notification.getType(), notification.getTitle(), notification.getMessage(), notification.isRead(), notification.getCreatedAt()));
  }

  private Optional<User> currentUser() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || authentication.getName() == null) {
      return Optional.empty();
    }
    return userRepository.findByEmail(authentication.getName());
  }
}
