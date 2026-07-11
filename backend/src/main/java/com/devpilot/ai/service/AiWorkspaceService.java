package com.devpilot.ai.service;

import com.devpilot.ai.model.AiChatMessage;
import com.devpilot.ai.repository.AiChatMessageRepository;
import com.devpilot.config.AppProperties;
import com.devpilot.shared.dto.ai.AiRequest;
import com.devpilot.shared.util.SecurityUtils;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AiWorkspaceService {

  private static final Logger log = LoggerFactory.getLogger(AiWorkspaceService.class);

  private final RepositoryIntelligenceService repositoryIntelligenceService;
  private final PromptRouterService promptRouterService;
  private final AiChatMessageRepository aiChatMessageRepository;
  private final AppProperties appProperties;

  public AiWorkspaceService(
      RepositoryIntelligenceService repositoryIntelligenceService,
      PromptRouterService promptRouterService,
      AiChatMessageRepository aiChatMessageRepository,
      AppProperties appProperties) {
    this.repositoryIntelligenceService = repositoryIntelligenceService;
    this.promptRouterService = promptRouterService;
    this.aiChatMessageRepository = aiChatMessageRepository;
    this.appProperties = appProperties;
  }

  public ChatPrompt preparePrompt(AiRequest request) {
    Path workspaceRoot = resolveWorkspaceRoot(request.workspacePath());
    String userId = SecurityUtils.currentUserId() != null ? SecurityUtils.currentUserId() : "system";

    aiChatMessageRepository.save(new AiChatMessage(userId, "user", request.question()));

    String context = repositoryIntelligenceService.buildPromptContext(request.question(), workspaceRoot);
    List<String> sources = repositoryIntelligenceService.findRelevantPaths(request.question(), workspaceRoot);

    List<AiChatMessage> history = aiChatMessageRepository.findByUserIdOrderByCreatedAtAsc(userId);
    String conversationContext = history.stream()
        .map(message -> message.getRole().toUpperCase() + ": " + message.getContent())
        .collect(Collectors.joining("\n"));

    String systemInstruction = promptRouterService.getSystemInstruction(request.type());
    String prompt = "Relevant Workspace Context:\n" + context + "\n\n"
        + "Conversation History Memory:\n" + conversationContext + "\n\n"
        + "User Question: " + request.question();

    return new ChatPrompt(userId, context, sources, systemInstruction, prompt);
  }

  public void saveAssistantMessage(String userId, String answer) {
    aiChatMessageRepository.save(new AiChatMessage(userId, "assistant", answer));
  }

  public List<AiChatMessage> getHistoryForCurrentUser() {
    String userId = SecurityUtils.currentUserId() != null ? SecurityUtils.currentUserId() : "system";
    return aiChatMessageRepository.findByUserIdOrderByCreatedAtAsc(userId);
  }

  public void clearHistoryForCurrentUser() {
    String userId = SecurityUtils.currentUserId() != null ? SecurityUtils.currentUserId() : "system";
    aiChatMessageRepository.deleteByUserId(userId);
  }

  public Path resolveWorkspaceRoot(String workspacePath) {
    String baseDir = appProperties.getWorkspace().getBaseDir();
    Path safeRoot = (baseDir != null && !baseDir.isBlank())
        ? Path.of(baseDir).normalize().toAbsolutePath()
        : null;

    if (workspacePath != null && !workspacePath.isBlank()) {
      Path requested = Path.of(workspacePath).normalize().toAbsolutePath();
      if (safeRoot != null && !requested.startsWith(safeRoot)) {
        log.warn("Path traversal attempt blocked: requested={} safeRoot={}", requested, safeRoot);
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Workspace path is outside the permitted directory");
      }
      return requested;
    }

    Path current = Path.of(System.getProperty("user.dir"));
    if (Files.exists(current.resolve("apps"))) {
      return current;
    }
    return current.getParent() != null ? current.getParent() : current;
  }

  public record ChatPrompt(String userId, String context, List<String> sources, String systemInstruction, String prompt) {}
}
