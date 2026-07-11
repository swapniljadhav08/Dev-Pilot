package com.devpilot.shared.dto.docs;

public record DocumentationRequest(
  String projectName,
  String description,
  String moduleName,
  String endpointSummary,
  String className,
  String classPurpose,
  String methodName,
  String methodBehavior,
  String decisionTitle,
  String decisionRationale,
  String query
) {
}
