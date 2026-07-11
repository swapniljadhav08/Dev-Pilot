package com.devpilot.shared.dto.repository;

import java.time.Instant;

public record RepositoryResponse(
  String id,
  String connectionId,
  String name,
  String fullName,
  String description,
  String provider,
  String defaultBranch,
  String latestCommitSha,
  String latestCommitMessage,
  Integer openPullRequests,
  Integer contributors,
  Integer releases,
  String lastSyncedAt,
  Instant createdAt
) {
}
