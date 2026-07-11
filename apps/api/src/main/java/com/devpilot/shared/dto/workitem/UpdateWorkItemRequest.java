package com.devpilot.shared.dto.workitem;

public record UpdateWorkItemRequest(
  String title,
  String description,
  String type,
  String status,
  String priority
) {
}
