package com.devpilot.shared.dto.project;

public record ProjectListItemResponse(
  String id,
  String name,
  String description,
  String organizationId,
  String organizationName,
  String role
) {
}
