package com.devpilot.analytics.controller;

import com.devpilot.analytics.service.AnalyticsService;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.shared.dto.analytics.AnalyticsResponse;
import com.devpilot.workitems.repository.WorkItemRepository;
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
  private final ProjectRepository projectRepository;
  private final WorkItemRepository workItemRepository;

  public AnalyticsController(AnalyticsService analyticsService, ProjectRepository projectRepository, WorkItemRepository workItemRepository) {
    this.analyticsService = analyticsService;
    this.projectRepository = projectRepository;
    this.workItemRepository = workItemRepository;
  }

  @GetMapping
  public ResponseEntity<AnalyticsResponse> dashboard() {
    int totalProjects = (int) projectRepository.count();
    int totalWorkItems = (int) workItemRepository.count();
    // MVP: treat all projects as active (no status column on Project entity yet).
    int activeProjects = totalProjects;
    int archivedProjects = 0;
    var summary = analyticsService.buildProjectSummary(totalProjects, activeProjects, archivedProjects, totalWorkItems);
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

