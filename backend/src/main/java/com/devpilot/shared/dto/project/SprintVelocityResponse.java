package com.devpilot.shared.dto.project;

public record SprintVelocityResponse(
  String sprintId,
  String sprintName,
  int pointsCompleted
) {}
