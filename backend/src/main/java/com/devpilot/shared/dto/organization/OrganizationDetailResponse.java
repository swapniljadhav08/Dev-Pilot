package com.devpilot.shared.dto.organization;

public record OrganizationDetailResponse(
  String id,
  String name,
  String slug,
  String role,
  int memberCount,
  int projectCount
) {
}
