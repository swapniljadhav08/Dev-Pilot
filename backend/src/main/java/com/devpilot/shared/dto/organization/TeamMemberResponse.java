package com.devpilot.shared.dto.organization;

public record TeamMemberResponse(
  String id,
  String teamId,
  String userId,
  String email,
  String fullName,
  String role,
  String createdAt
) {}
