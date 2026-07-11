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
  String sprintId,
  String epicId,
  Integer storyPoints,
  Instant dueDate,
  String assigneeId,
  String bugSeverity,
  String bugReproductionSteps,
  Instant createdAt,
  Instant updatedAt
) {
}
