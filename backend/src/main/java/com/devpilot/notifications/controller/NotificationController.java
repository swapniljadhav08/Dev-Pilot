package com.devpilot.notifications.controller;

import com.devpilot.notifications.model.Notification;
import com.devpilot.notifications.model.NotificationSetting;
import com.devpilot.notifications.service.NotificationRegistry;
import com.devpilot.notifications.service.NotificationService;
import com.devpilot.shared.dto.notification.NotificationResponse;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/notifications")
@SuppressWarnings("null")
public class NotificationController {

  private final NotificationService notificationService;
  private final NotificationRegistry notificationRegistry;

  public NotificationController(
      NotificationService notificationService,
      NotificationRegistry notificationRegistry) {
    this.notificationService = notificationService;
    this.notificationRegistry = notificationRegistry;
  }

  @GetMapping
  public List<NotificationResponse> list() {
    return notificationService.currentUser().map(user -> notificationService.listForRecipient(user.getId()).stream()
        .map(notification -> new NotificationResponse(notification.getId(), notification.getType(), notification.getTitle(), notification.getMessage(), notification.isRead(), notification.getCreatedAt()))
        .toList()).orElse(List.of());
  }

  @GetMapping("/unread-count")
  public ResponseEntity<Long> unreadCount() {
    return notificationService.currentUser()
        .map(user -> ResponseEntity.ok(notificationService.unreadCount(user.getId())))
        .orElseGet(() -> ResponseEntity.ok(0L));
  }

  @PostMapping("/{id}/read")
  public ResponseEntity<NotificationResponse> markRead(@PathVariable String id) {
    Notification notification = notificationService.markAsRead(id);
    return ResponseEntity.ok(new NotificationResponse(notification.getId(), notification.getType(), notification.getTitle(), notification.getMessage(), notification.isRead(), notification.getCreatedAt()));
  }

  @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  public SseEmitter stream() {
    return notificationService.currentUser()
        .map(user -> notificationRegistry.register(user.getId()))
        .orElseThrow(() -> new IllegalStateException("Unauthorized"));
  }

  @GetMapping("/settings")
  public ResponseEntity<NotificationSetting> getSettings() {
    return notificationService.getSettingsForCurrentUser()
        .map(ResponseEntity::ok)
        .orElseGet(() -> ResponseEntity.status(401).build());
  }

  @PutMapping("/settings")
  public ResponseEntity<NotificationSetting> updateSettings(@RequestBody NotificationSetting request) {
    return notificationService.updateSettingsForCurrentUser(request)
        .map(ResponseEntity::ok)
        .orElseGet(() -> ResponseEntity.status(401).build());
  }
}
