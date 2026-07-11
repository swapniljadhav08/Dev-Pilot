package com.devpilot.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

import com.devpilot.ai.model.WorkspaceFileChunk;
import com.devpilot.ai.repository.WorkspaceFileChunkRepository;
import com.devpilot.ai.service.RepositoryIntelligenceService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class RepositoryIntelligenceServiceTest {

  @TempDir
  Path tempDir;

  private WorkspaceFileChunkRepository chunkRepository;
  private Executor executor;
  private ObjectMapper objectMapper;
  private List<WorkspaceFileChunk> savedChunks;
  private RepositoryIntelligenceService service;

  @BeforeEach
  void setUp() {
    chunkRepository = mock(WorkspaceFileChunkRepository.class);
    executor = Runnable::run; // Synchronous executor for testing
    objectMapper = new ObjectMapper();
    savedChunks = new ArrayList<>();

    // Mock DB operations to act like an in-memory database
    when(chunkRepository.findByWorkspacePath(anyString())).thenAnswer(inv -> new ArrayList<>(savedChunks));
    when(chunkRepository.saveAll(any())).thenAnswer(inv -> {
      List<WorkspaceFileChunk> list = inv.getArgument(0);
      savedChunks.clear();
      savedChunks.addAll(list);
      return savedChunks;
    });
    doAnswer(inv -> {
      savedChunks.clear();
      return null;
    }).when(chunkRepository).deleteByWorkspacePath(anyString());

    service = new RepositoryIntelligenceService(null, null, null, chunkRepository, executor, objectMapper);
  }

  @Test
  void indexesWorkspaceFilesIntoRetrievableChunks() throws Exception {
    Files.createDirectories(tempDir.resolve("src"));
    Files.writeString(tempDir.resolve("src/app.java"), "public class App {\n  public static void main(String[] args) {\n    System.out.println(\"hello\");\n  }\n}\n");

    List<RepositoryIntelligenceService.IndexedChunk> chunks = service.indexWorkspace(tempDir);

    assertFalse(chunks.isEmpty());
    assertTrue(chunks.stream().anyMatch(chunk -> chunk.path().contains("app.java")));
    assertFalse(savedChunks.isEmpty());
    assertEquals("v1", savedChunks.get(0).getIndexVersion());
    assertFalse(savedChunks.get(0).getFileHash().isBlank());
  }

  @Test
  void buildsPromptContextWithRelevantFileSnippets() throws Exception {
    Files.createDirectories(tempDir.resolve("src"));
    Files.writeString(tempDir.resolve("src/auth.ts"), "export function login() { return 'ok'; }\n");

    service.indexWorkspace(tempDir);
    String context = service.buildPromptContext("How does login work?", tempDir);

    assertTrue(context.contains("auth.ts"));
    assertTrue(context.contains("login"));
  }
}
