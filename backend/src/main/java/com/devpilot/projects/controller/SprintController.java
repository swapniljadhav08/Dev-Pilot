package com.devpilot.projects.controller;

import com.devpilot.projects.model.Sprint;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.projects.repository.SprintRepository;
import com.devpilot.shared.dto.project.CreateSprintRequest;
import com.devpilot.shared.dto.project.SprintResponse;
import com.devpilot.shared.dto.project.SprintVelocityResponse;
import com.devpilot.shared.dto.project.BurndownDataPoint;
import com.devpilot.workitems.model.WorkItem;
import com.devpilot.workitems.repository.WorkItemRepository;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects")
@SuppressWarnings("null")
public class SprintController {

  private final SprintRepository sprintRepository;
  private final ProjectRepository projectRepository;
  private final WorkItemRepository workItemRepository;

  public SprintController(
    SprintRepository sprintRepository,
    ProjectRepository projectRepository,
    WorkItemRepository workItemRepository
  ) {
    this.sprintRepository = sprintRepository;
    this.projectRepository = projectRepository;
    this.workItemRepository = workItemRepository;
  }

  @GetMapping("/{projectId}/sprints")
  public ResponseEntity<List<SprintResponse>> list(@PathVariable String projectId) {
    if (!projectRepository.existsById(projectId)) {
      return ResponseEntity.notFound().build();
    }
    List<SprintResponse> list = sprintRepository.findByProjectId(projectId).stream()
      .map(s -> new SprintResponse(s.getId(), s.getProjectId(), s.getName(), s.getStatus(), s.getStartDate(), s.getEndDate(), s.getCreatedAt()))
      .toList();
    return ResponseEntity.ok(list);
  }

  @PostMapping("/{projectId}/sprints")
  public ResponseEntity<SprintResponse> create(@PathVariable String projectId, @Valid @RequestBody CreateSprintRequest request) {
    if (!projectRepository.existsById(projectId)) {
      return ResponseEntity.notFound().build();
    }
    Sprint sprint = sprintRepository.save(new Sprint(
      projectId,
      request.name(),
      request.status() != null ? request.status() : "FUTURE",
      request.startDate(),
      request.endDate()
    ));
    return ResponseEntity.ok(new SprintResponse(sprint.getId(), sprint.getProjectId(), sprint.getName(), sprint.getStatus(), sprint.getStartDate(), sprint.getEndDate(), sprint.getCreatedAt()));
  }

  @PutMapping("/sprints/{sprintId}")
  public ResponseEntity<SprintResponse> update(@PathVariable String sprintId, @RequestBody CreateSprintRequest request) {
    return sprintRepository.findById(sprintId)
      .map(sprint -> {
        if (request.name() != null) sprint.setName(request.name());
        if (request.status() != null) sprint.setStatus(request.status());
        if (request.startDate() != null) sprint.setStartDate(request.startDate());
        if (request.endDate() != null) sprint.setEndDate(request.endDate());
        Sprint saved = sprintRepository.save(sprint);
        return ResponseEntity.ok(new SprintResponse(saved.getId(), saved.getProjectId(), saved.getName(), saved.getStatus(), saved.getStartDate(), saved.getEndDate(), saved.getCreatedAt()));
      })
      .orElseGet(() -> ResponseEntity.notFound().build());
  }

  @GetMapping("/{projectId}/velocity")
  public ResponseEntity<List<SprintVelocityResponse>> velocity(@PathVariable String projectId) {
    if (!projectRepository.existsById(projectId)) {
      return ResponseEntity.notFound().build();
    }
    List<Sprint> sprints = sprintRepository.findByProjectId(projectId);
    List<SprintVelocityResponse> velocities = sprints.stream()
      .map(s -> {
        int sum = workItemRepository.findBySprintId(s.getId()).stream()
          .filter(item -> "DONE".equalsIgnoreCase(item.getStatus()) || "COMPLETED".equalsIgnoreCase(item.getStatus()))
          .mapToInt(item -> item.getStoryPoints() != null ? item.getStoryPoints() : 0)
          .sum();
        return new SprintVelocityResponse(s.getId(), s.getName(), sum);
      })
      .toList();
    return ResponseEntity.ok(velocities);
  }

  @GetMapping("/sprints/{sprintId}/burndown")
  public ResponseEntity<List<BurndownDataPoint>> burndown(@PathVariable String sprintId) {
    return sprintRepository.findById(sprintId)
      .map(sprint -> {
        List<WorkItem> items = workItemRepository.findBySprintId(sprintId);
        int totalPoints = items.stream().mapToInt(i -> i.getStoryPoints() != null ? i.getStoryPoints() : 0).sum();
        
        Instant start = sprint.getStartDate() != null ? sprint.getStartDate() : sprint.getCreatedAt();
        Instant end = sprint.getEndDate() != null ? sprint.getEndDate() : start.plus(java.time.Duration.ofDays(14));
        
        long days = java.time.Duration.between(start, end).toDays();
        if (days <= 0) days = 14;
        
        List<BurndownDataPoint> points = new java.util.ArrayList<>();
        
        for (int i = 0; i <= days; i++) {
          Instant currentDay = start.plus(java.time.Duration.ofDays(i));
          double ideal = totalPoints - (double) i * ((double) totalPoints / days);
          
          int completedBefore = items.stream()
            .filter(item -> "DONE".equalsIgnoreCase(item.getStatus()) || "COMPLETED".equalsIgnoreCase(item.getStatus()))
            .filter(item -> item.getUpdatedAt().isBefore(currentDay))
            .mapToInt(item -> item.getStoryPoints() != null ? item.getStoryPoints() : 0)
            .sum();
            
          double actual = Math.max(0, totalPoints - completedBefore);
          
          String dateStr = java.time.LocalDate.ofInstant(currentDay, java.time.ZoneOffset.UTC).toString();
          points.add(new BurndownDataPoint(dateStr, Math.max(0, ideal), actual));
        }
        
        return ResponseEntity.ok(points);
      })
      .orElseGet(() -> ResponseEntity.notFound().build());
  }
}
