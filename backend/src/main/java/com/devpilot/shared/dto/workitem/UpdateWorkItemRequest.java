package com.devpilot.shared.dto.workitem;

import java.time.Instant;

public record UpdateWorkItemRequest(
  String title,
  String description,
  String type,
  String status,
  String priority,
  String sprintId,
  String epicId,
  Integer storyPoints,
  Instant dueDate,
  String assigneeId,
  String bugSeverity,
  String bugReproductionSteps
) {
}
