package com.devpilot.shared.dto.repository;

import jakarta.validation.constraints.NotBlank;

public record ConnectRepositoryRequest(@NotBlank String provider, @NotBlank String accessToken) {
}
