package com.devpilot.ai.controller;

import com.devpilot.ai.service.RepositoryIntelligenceService;
import com.devpilot.shared.dto.ai.AiRequest;
import com.devpilot.shared.dto.ai.AiResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiWorkspaceController {

  private final RepositoryIntelligenceService repositoryIntelligenceService;

  public AiWorkspaceController(RepositoryIntelligenceService repositoryIntelligenceService) {
    this.repositoryIntelligenceService = repositoryIntelligenceService;
  }

  @PostMapping("/chat")
  public ResponseEntity<AiResponse> chat(@RequestBody AiRequest request) {
    Path workspaceRoot = resolveWorkspaceRoot(request.workspacePath());
    String context = repositoryIntelligenceService.buildPromptContext(request.question(), workspaceRoot);
    List<String> sources = repositoryIntelligenceService.findRelevantPaths(request.question(), workspaceRoot);
    String answer = generateAnswer(request.question(), context);
    return ResponseEntity.ok(new AiResponse(answer, sources, context));
  }

  @GetMapping("/health")
  public ResponseEntity<String> health() {
    return ResponseEntity.ok("ai-ready");
  }

  private Path resolveWorkspaceRoot(String workspacePath) {
    if (workspacePath != null && !workspacePath.isBlank()) {
      Path path = Path.of(workspacePath);
      if (path.isAbsolute()) {
        return path;
      }
      return Path.of(System.getProperty("user.dir")).resolve(path);
    }

    Path current = Path.of(System.getProperty("user.dir"));
    if (Files.exists(current.resolve("apps"))) {
      return current;
    }
    return current.getParent() != null ? current.getParent() : current;
  }

  private String generateAnswer(String question, String context) {
    String normalized = question == null ? "" : question.toLowerCase();
    if (normalized.contains("test")) {
      return "Suggested action: add focused unit tests for the most relevant module, using the repository context above as guidance.";
    }
    if (normalized.contains("doc") || normalized.contains("document")) {
      return "Suggested action: add a concise README or module-level documentation section that explains the current implementation and usage.";
    }
    if (normalized.contains("change") || normalized.contains("summary")) {
      return "Suggested action: summarize the recent changes by grouping them into features, bug fixes, and follow-up work.";
    }
    if (normalized.contains("explain") || normalized.contains("what")) {
      return "The repository context indicates the relevant implementation area. Review the referenced files and explain the behavior in terms of entry points, data flow, and dependencies.";
    }
    return "I used the current workspace context to draft a concise, codebase-aware response. Review the context snippets and refine the answer for your exact implementation needs.\n\n" + context;
  }
}
