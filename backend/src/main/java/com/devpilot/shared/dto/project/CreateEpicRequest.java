package com.devpilot.shared.dto.project;

import jakarta.validation.constraints.NotBlank;

public record CreateEpicRequest(
  @NotBlank(message = "Epic name is required")
  String name,
  String description,
  String status
) {}
