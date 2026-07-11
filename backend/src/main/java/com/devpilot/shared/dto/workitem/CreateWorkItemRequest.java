package com.devpilot.shared.dto.workitem;

import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public record CreateWorkItemRequest(
  @NotBlank String projectId,
  @NotBlank String title,
  String description,
  @NotBlank String type,
  @NotBlank String status,
  @NotBlank String priority,
  String sprintId,
  String epicId,
  Integer storyPoints,
  Instant dueDate,
  String assigneeId,
  String bugSeverity,
  String bugReproductionSteps
) {
}
