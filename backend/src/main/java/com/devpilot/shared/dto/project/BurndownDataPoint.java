package com.devpilot.shared.dto.project;

public record BurndownDataPoint(
  String date,
  double idealRemaining,
  double actualRemaining
) {}
