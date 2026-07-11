package com.devpilot.shared.dto.analytics;

import java.util.List;

public record AnalyticsResponse(int totalProjects, int activeProjects, int archivedProjects, int totalWorkItems, double completionRatio, List<String> recentEvents) {
}
