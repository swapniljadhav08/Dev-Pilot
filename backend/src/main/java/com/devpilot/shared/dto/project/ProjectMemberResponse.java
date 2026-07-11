package com.devpilot.shared.dto.project;

public record ProjectMemberResponse(
  String id,
  String projectId,
  String userId,
  String email,
  String fullName,
  String role,
  String createdAt
) {}
