package com.devpilot.shared.dto.repository;

import jakarta.validation.constraints.NotBlank;

public record LinkRepositoryRequest(@NotBlank String repositoryId, @NotBlank String projectId) {
}
