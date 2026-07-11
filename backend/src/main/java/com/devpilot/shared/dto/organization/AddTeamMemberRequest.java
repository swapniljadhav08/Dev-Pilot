package com.devpilot.shared.dto.organization;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AddTeamMemberRequest(
  @NotBlank(message = "Email is required")
  @Email(message = "Invalid email format")
  String email,
  @NotBlank(message = "Role is required")
  String role
) {}
