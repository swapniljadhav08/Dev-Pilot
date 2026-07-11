package com.devpilot.workitems.controller;

import com.devpilot.auth.model.User;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.shared.util.SecurityUtils;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.shared.dto.workitem.AddCommentRequest;
import com.devpilot.shared.dto.workitem.CreateWorkItemRequest;
import com.devpilot.shared.dto.workitem.UpdateWorkItemRequest;
import com.devpilot.shared.dto.workitem.WorkItemActivityResponse;
import com.devpilot.shared.dto.workitem.WorkItemCommentResponse;
import com.devpilot.shared.dto.workitem.WorkItemResponse;
import com.devpilot.workitems.model.WorkItem;
import com.devpilot.workitems.model.WorkItemActivity;
import com.devpilot.workitems.model.WorkItemComment;
import com.devpilot.workitems.repository.WorkItemActivityRepository;
import com.devpilot.workitems.repository.WorkItemCommentRepository;
import com.devpilot.workitems.repository.WorkItemRepository;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/work-items")
@SuppressWarnings("null")
public class WorkItemController {

  private final WorkItemRepository workItemRepository;
  private final ProjectRepository projectRepository;
  private final UserRepository userRepository;
  private final WorkItemCommentRepository workItemCommentRepository;
  private final WorkItemActivityRepository workItemActivityRepository;

  public WorkItemController(
    WorkItemRepository workItemRepository,
    ProjectRepository projectRepository,
    UserRepository userRepository,
    WorkItemCommentRepository workItemCommentRepository,
    WorkItemActivityRepository workItemActivityRepository
  ) {
    this.workItemRepository = workItemRepository;
    this.projectRepository = projectRepository;
    this.userRepository = userRepository;
    this.workItemCommentRepository = workItemCommentRepository;
    this.workItemActivityRepository = workItemActivityRepository;
  }

  @GetMapping
  public List<WorkItemResponse> list() {
    return workItemRepository.findAll().stream().map(this::toResponse).toList();
  }

  @GetMapping("/project/{projectId}")
  public List<WorkItemResponse> listByProject(@PathVariable String projectId) {
    return workItemRepository.findByProjectId(projectId).stream().map(this::toResponse).toList();
  }

  @GetMapping("/{id}")
  public ResponseEntity<WorkItemResponse> detail(@PathVariable String id) {
    return workItemRepository.findById(id).map(item -> ResponseEntity.ok(toResponse(item))).orElseGet(() -> ResponseEntity.notFound().build());
  }

  @PostMapping
  public ResponseEntity<WorkItemResponse> create(@Valid @RequestBody CreateWorkItemRequest request) {
    if (!projectRepository.existsById(request.projectId())) {
      return ResponseEntity.badRequest().build();
    }

    String createdBy = currentUser().map(User::getId).orElse("system");
    WorkItem item = new WorkItem(request.projectId(), request.title(), request.description(), request.type(), request.status(), request.priority(), createdBy);
    item.setSprintId(request.sprintId());
    item.setEpicId(request.epicId());
    item.setStoryPoints(request.storyPoints());
    item.setDueDate(request.dueDate());
    item.setAssigneeId(request.assigneeId());
    item.setBugSeverity(request.bugSeverity());
    item.setBugReproductionSteps(request.bugReproductionSteps());
    
    WorkItem saved = workItemRepository.save(item);
    workItemActivityRepository.save(new WorkItemActivity(saved.getId(), "Work item created"));
    return ResponseEntity.ok(toResponse(saved));
  }

  @PutMapping("/{id}")
  public ResponseEntity<WorkItemResponse> update(@PathVariable String id, @RequestBody UpdateWorkItemRequest request) {
    return workItemRepository.findById(id).map(existing -> {
      if (request.title() != null) {
        existing.setTitle(request.title());
      }
      if (request.description() != null) {
        existing.setDescription(request.description());
      }
      if (request.type() != null) {
        existing.setType(request.type());
      }
      if (request.status() != null) {
        existing.setStatus(request.status());
      }
      if (request.priority() != null) {
        existing.setPriority(request.priority());
      }
      if (request.sprintId() != null) {
        existing.setSprintId(request.sprintId());
      }
      if (request.epicId() != null) {
        existing.setEpicId(request.epicId());
      }
      if (request.storyPoints() != null) {
        existing.setStoryPoints(request.storyPoints());
      }
      if (request.dueDate() != null) {
        existing.setDueDate(request.dueDate());
      }
      if (request.assigneeId() != null) {
        existing.setAssigneeId(request.assigneeId());
      }
      if (request.bugSeverity() != null) {
        existing.setBugSeverity(request.bugSeverity());
      }
      if (request.bugReproductionSteps() != null) {
        existing.setBugReproductionSteps(request.bugReproductionSteps());
      }
      existing.setUpdatedAt(Instant.now());
      WorkItem saved = workItemRepository.save(existing);
      workItemActivityRepository.save(new WorkItemActivity(saved.getId(), "Work item updated"));
      return ResponseEntity.ok(toResponse(saved));
    }).orElseGet(() -> ResponseEntity.notFound().build());
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> delete(@PathVariable String id) {
    if (!workItemRepository.existsById(id)) {
      return ResponseEntity.notFound().build();
    }
    workItemRepository.deleteById(id);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/{id}/comments")
  public List<WorkItemCommentResponse> comments(@PathVariable String id) {
    return workItemCommentRepository.findByWorkItemIdOrderByCreatedAtAsc(id).stream()
      .map(comment -> new WorkItemCommentResponse(comment.getId(), comment.getWorkItemId(), comment.getAuthorId(), comment.getContent(), comment.getCreatedAt()))
      .toList();
  }

  @PostMapping("/{id}/comments")
  public ResponseEntity<WorkItemCommentResponse> addComment(@PathVariable String id, @Valid @RequestBody AddCommentRequest request) {
    return workItemRepository.findById(id).map(item -> {
      String authorId = currentUser().map(User::getId).orElse("system");
      WorkItemComment comment = workItemCommentRepository.save(new WorkItemComment(item.getId(), authorId, request.content()));
      workItemActivityRepository.save(new WorkItemActivity(item.getId(), "Comment added"));
      return ResponseEntity.ok(new WorkItemCommentResponse(comment.getId(), comment.getWorkItemId(), comment.getAuthorId(), comment.getContent(), comment.getCreatedAt()));
    }).orElseGet(() -> ResponseEntity.notFound().build());
  }

  @GetMapping("/{id}/activity")
  public List<WorkItemActivityResponse> activity(@PathVariable String id) {
    return workItemActivityRepository.findByWorkItemIdOrderByCreatedAtDesc(id).stream()
      .map(activity -> new WorkItemActivityResponse(activity.getId(), activity.getWorkItemId(), activity.getMessage(), activity.getCreatedAt()))
      .toList();
  }

  private WorkItemResponse toResponse(WorkItem item) {
    return new WorkItemResponse(
      item.getId(),
      item.getProjectId(),
      item.getTitle(),
      item.getDescription(),
      item.getType(),
      item.getStatus(),
      item.getPriority(),
      item.getCreatedBy(),
      item.getSprintId(),
      item.getEpicId(),
      item.getStoryPoints(),
      item.getDueDate(),
      item.getAssigneeId(),
      item.getBugSeverity(),
      item.getBugReproductionSteps(),
      item.getCreatedAt(),
      item.getUpdatedAt()
    );
  }

  private Optional<User> currentUser() {
    UserPrincipal principal = SecurityUtils.currentPrincipal().orElse(null);
    if (principal == null) return Optional.empty();
    return userRepository.findByEmail(principal.getEmail());
  }
}
