package com.devpilot.ai.controller;

import com.devpilot.ai.service.AiWorkspaceService;
import com.devpilot.ai.service.GeminiClient;
import com.devpilot.shared.dto.ai.AiRequest;
import com.devpilot.shared.dto.ai.AiResponse;
import java.util.List;
import java.util.concurrent.Executor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/ai")
@SuppressWarnings("null")
public class AiWorkspaceController {

  private static final Logger log = LoggerFactory.getLogger(AiWorkspaceController.class);

  private final GeminiClient geminiClient;
  private final AiWorkspaceService aiWorkspaceService;
  private final Executor taskExecutor;

  public AiWorkspaceController(
      GeminiClient geminiClient,
      AiWorkspaceService aiWorkspaceService,
      @Qualifier("applicationTaskExecutor") Executor taskExecutor
  ) {
    this.geminiClient = geminiClient;
    this.aiWorkspaceService = aiWorkspaceService;
    this.taskExecutor = taskExecutor;
  }

  @PostMapping("/chat")
  public ResponseEntity<AiResponse> chat(@RequestBody AiRequest request) {
    AiWorkspaceService.ChatPrompt prompt = aiWorkspaceService.preparePrompt(request);
    String answer = geminiClient.generateContent(prompt.systemInstruction(), prompt.prompt());
    aiWorkspaceService.saveAssistantMessage(prompt.userId(), answer);
    return ResponseEntity.ok(new AiResponse(answer, prompt.sources(), prompt.context()));
  }

  @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  public SseEmitter chatStream(@RequestBody AiRequest request) {
    SseEmitter emitter = new SseEmitter(60000L);
    AiWorkspaceService.ChatPrompt prompt = aiWorkspaceService.preparePrompt(request);

    taskExecutor.execute(() -> {
      try {
        String answer = geminiClient.generateContent(prompt.systemInstruction(), prompt.prompt());
        aiWorkspaceService.saveAssistantMessage(prompt.userId(), answer);

        int chunkSize = 20;
        for (int i = 0; i < answer.length(); i += chunkSize) {
          String chunk = answer.substring(i, Math.min(i + chunkSize, answer.length()));
          emitter.send(SseEmitter.event().data(chunk).name("chunk"));
          Thread.sleep(30);
        }
        emitter.send(SseEmitter.event().data("[DONE]").name("done"));
        emitter.complete();
      } catch (Exception e) {
        log.error("AI stream failed for userId={}: {}", prompt.userId(), e.getMessage(), e);
        try {
          emitter.send(SseEmitter.event().data("Error occurred. Please try again.").name("error"));
        } catch (Exception ignored) {
          log.debug("Unable to send SSE error event", ignored);
        }
        emitter.completeWithError(e);
      }
    });

    return emitter;
  }

  @GetMapping("/history")
  public ResponseEntity<List<com.devpilot.ai.model.AiChatMessage>> getHistory() {
    return ResponseEntity.ok(aiWorkspaceService.getHistoryForCurrentUser());
  }

  @DeleteMapping("/history")
  @Transactional
  public ResponseEntity<Void> clearHistory() {
    aiWorkspaceService.clearHistoryForCurrentUser();
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/health")
  public ResponseEntity<String> health() {
    return ResponseEntity.ok("ai-ready");
  }

}
