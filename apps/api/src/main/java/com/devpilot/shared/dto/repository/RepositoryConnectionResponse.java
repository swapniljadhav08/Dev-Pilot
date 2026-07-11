package com.devpilot.shared.dto.repository;

import java.time.Instant;

public record RepositoryConnectionResponse(String id, String provider, String updatedAt, Instant createdAt) {
}
