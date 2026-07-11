package com.devpilot.shared.dto.organization;

import jakarta.validation.constraints.NotBlank;

public record CreateOrganizationRequest(
  @NotBlank String name,
  @NotBlank String slug
) {
}
