package com.devpilot.shared.dto.notification;

import java.time.Instant;

public record NotificationResponse(String id, String type, String title, String message, boolean read, Instant createdAt) {
}
