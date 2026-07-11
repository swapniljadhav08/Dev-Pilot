package com.devpilot.shared.dto.organization;

import jakarta.validation.constraints.NotBlank;

public record CreateTeamRequest(
  @NotBlank(message = "Team name is required")
  String name,
  String description
) {}
