package com.devpilot.shared.dto.project;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AddProjectMemberRequest(
  @NotBlank(message = "Email is required")
  @Email(message = "Invalid email format")
  String email,
  @NotBlank(message = "Role is required")
  String role
) {}
