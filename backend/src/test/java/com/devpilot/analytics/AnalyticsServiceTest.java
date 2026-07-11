package com.devpilot.analytics;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.devpilot.analytics.service.AnalyticsService;
import org.junit.jupiter.api.Test;

class AnalyticsServiceTest {

  @Test
  void summarizesProjectMetrics() {
    AnalyticsService service = new AnalyticsService(null, null, null, null, null);

    var summary = service.buildProjectSummary(3, 2, 1, 4);

    assertEquals(3, summary.getTotalProjects());
    assertTrue(summary.getCompletionRatio() > 0.0);
  }
}
