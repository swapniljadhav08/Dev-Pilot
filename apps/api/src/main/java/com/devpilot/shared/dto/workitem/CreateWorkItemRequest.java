package com.devpilot.shared.dto.workitem;

import jakarta.validation.constraints.NotBlank;

public record CreateWorkItemRequest(
  @NotBlank String projectId,
  @NotBlank String title,
  String description,
  @NotBlank String type,
  @NotBlank String status,
  @NotBlank String priority
) {
}
