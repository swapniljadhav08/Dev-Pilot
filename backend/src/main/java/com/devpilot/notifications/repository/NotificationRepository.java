package com.devpilot.notifications.repository;

import com.devpilot.notifications.model.Notification;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, String> {
  List<Notification> findByRecipientIdOrderByCreatedAtDesc(String recipientId);
  long countByRecipientIdAndReadFalse(String recipientId);
}
