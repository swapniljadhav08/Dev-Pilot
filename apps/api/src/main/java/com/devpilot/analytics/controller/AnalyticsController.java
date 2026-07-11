package com.devpilot.analytics.controller;

import com.devpilot.analytics.service.AnalyticsService;
import com.devpilot.shared.dto.analytics.AnalyticsResponse;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

  private final AnalyticsService analyticsService;

  public AnalyticsController(AnalyticsService analyticsService) {
    this.analyticsService = analyticsService;
  }

  @GetMapping
  public ResponseEntity<AnalyticsResponse> dashboard() {
    var summary = analyticsService.buildProjectSummary(4, 3, 1, 7);
    var events = analyticsService.recentEvents("project");
    return ResponseEntity.ok(new AnalyticsResponse(summary.totalProjects(), summary.activeProjects(), summary.archivedProjects(), summary.totalWorkItems(), summary.completionRatio(), events.stream().map(event -> event.getEventType()).toList()));
  }

  @PostMapping("/events")
  public ResponseEntity<String> recordEvent(
    @RequestParam String eventType,
    @RequestParam String entityType,
    @RequestParam(required = false) String entityId,
    @RequestParam(required = false) String actorId,
    @RequestParam(required = false) String metadata
  ) {
    analyticsService.recordEvent(eventType, entityType, entityId, actorId, metadata);
    return ResponseEntity.ok("recorded");
  }

  @GetMapping("/health")
  public ResponseEntity<String> health() {
    return ResponseEntity.ok("analytics-ready");
  }
}
