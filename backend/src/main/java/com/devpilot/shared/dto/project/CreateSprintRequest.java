package com.devpilot.shared.dto.project;

import jakarta.validation.constraints.NotBlank;
import java.time.Instant;

public record CreateSprintRequest(
  @NotBlank(message = "Sprint name is required")
  String name,
  String status,
  Instant startDate,
  Instant endDate
) {}
