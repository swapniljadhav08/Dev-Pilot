package com.devpilot.workspace.controller;

import com.devpilot.workspace.service.WorkspaceService;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/workspace")
@SuppressWarnings("null")
public class WorkspaceController {

  private final WorkspaceService workspaceService;

  public WorkspaceController(WorkspaceService workspaceService) {
    this.workspaceService = workspaceService;
  }

  @GetMapping("/files")
  public ResponseEntity<List<WorkspaceService.FileNode>> listFiles(@RequestParam(required = false) String workspacePath) {
    List<WorkspaceService.FileNode> nodes = workspaceService.listFiles(workspacePath);
    if (nodes.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(nodes);
  }

  @GetMapping("/file")
  public ResponseEntity<Map<String, String>> readFile(
      @RequestParam String path,
      @RequestParam(required = false) String workspacePath) {
    try {
      String content = workspaceService.readFile(workspacePath, path);
      return ResponseEntity.ok(Map.of("path", path, "content", content));
    } catch (IllegalArgumentException e) {
      return ResponseEntity.status(403).build();
    } catch (IllegalStateException e) {
      return ResponseEntity.internalServerError().build();
    }
  }

  @PostMapping("/file")
  public ResponseEntity<Void> writeFile(
      @RequestBody FileWriteRequest request,
      @RequestParam(required = false) String workspacePath) {
    try {
      workspaceService.writeFile(workspacePath, request.path(), request.content());
      return ResponseEntity.ok().build();
    } catch (IllegalArgumentException e) {
      return ResponseEntity.status(403).build();
    } catch (IllegalStateException e) {
      return ResponseEntity.internalServerError().build();
    }
  }

  public record FileWriteRequest(String path, String content) {}
}
