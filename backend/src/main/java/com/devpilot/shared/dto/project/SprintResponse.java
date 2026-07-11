package com.devpilot.shared.dto.project;

import java.time.Instant;

public record SprintResponse(
  String id,
  String projectId,
  String name,
  String status,
  Instant startDate,
  Instant endDate,
  Instant createdAt
) {}
