package com.devpilot.shared.dto.organization;

public record TeamResponse(
  String id,
  String organizationId,
  String name,
  String description,
  String createdAt
) {}
