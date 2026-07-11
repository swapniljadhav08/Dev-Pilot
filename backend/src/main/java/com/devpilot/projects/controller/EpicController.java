package com.devpilot.projects.controller;

import com.devpilot.projects.model.Epic;
import com.devpilot.projects.repository.EpicRepository;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.shared.dto.project.CreateEpicRequest;
import com.devpilot.shared.dto.project.EpicResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects")
@SuppressWarnings("null")
public class EpicController {

  private final EpicRepository epicRepository;
  private final ProjectRepository projectRepository;

  public EpicController(EpicRepository epicRepository, ProjectRepository projectRepository) {
    this.epicRepository = epicRepository;
    this.projectRepository = projectRepository;
  }

  @GetMapping("/{projectId}/epics")
  public ResponseEntity<List<EpicResponse>> list(@PathVariable String projectId) {
    if (!projectRepository.existsById(projectId)) {
      return ResponseEntity.notFound().build();
    }
    List<EpicResponse> list = epicRepository.findByProjectId(projectId).stream()
      .map(e -> new EpicResponse(e.getId(), e.getProjectId(), e.getName(), e.getDescription(), e.getStatus(), e.getCreatedAt()))
      .toList();
    return ResponseEntity.ok(list);
  }

  @PostMapping("/{projectId}/epics")
  public ResponseEntity<EpicResponse> create(@PathVariable String projectId, @Valid @RequestBody CreateEpicRequest request) {
    if (!projectRepository.existsById(projectId)) {
      return ResponseEntity.notFound().build();
    }
    Epic epic = epicRepository.save(new Epic(
      projectId,
      request.name(),
      request.description(),
      request.status() != null ? request.status() : "TODO"
    ));
    return ResponseEntity.ok(new EpicResponse(epic.getId(), epic.getProjectId(), epic.getName(), epic.getDescription(), epic.getStatus(), epic.getCreatedAt()));
  }

  @PutMapping("/epics/{epicId}")
  public ResponseEntity<EpicResponse> update(@PathVariable String epicId, @RequestBody CreateEpicRequest request) {
    return epicRepository.findById(epicId)
      .map(epic -> {
        if (request.name() != null) epic.setName(request.name());
        if (request.description() != null) epic.setDescription(request.description());
        if (request.status() != null) epic.setStatus(request.status());
        Epic saved = epicRepository.save(epic);
        return ResponseEntity.ok(new EpicResponse(saved.getId(), saved.getProjectId(), saved.getName(), saved.getDescription(), saved.getStatus(), saved.getCreatedAt()));
      })
      .orElseGet(() -> ResponseEntity.notFound().build());
  }
}
