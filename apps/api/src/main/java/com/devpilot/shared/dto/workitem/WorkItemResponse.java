package com.devpilot.shared.dto.workitem;

import java.time.Instant;

public record WorkItemResponse(
  String id,
  String projectId,
  String title,
  String description,
  String type,
  String status,
  String priority,
  String createdBy,
  Instant createdAt,
  Instant updatedAt
) {
}
