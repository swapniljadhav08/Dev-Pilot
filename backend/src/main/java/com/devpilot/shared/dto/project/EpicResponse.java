package com.devpilot.shared.dto.project;

import java.time.Instant;

public record EpicResponse(
  String id,
  String projectId,
  String name,
  String description,
  String status,
  Instant createdAt
) {}
