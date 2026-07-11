package com.devpilot.ai;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.devpilot.ai.service.RepositoryIntelligenceService;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class RepositoryIntelligenceServiceTest {

  @TempDir
  Path tempDir;

  @Test
  void indexesWorkspaceFilesIntoRetrievableChunks() throws Exception {
    Files.createDirectories(tempDir.resolve("src"));
    Files.writeString(tempDir.resolve("src/app.java"), "public class App {\n  public static void main(String[] args) {\n    System.out.println(\"hello\");\n  }\n}\n");

    RepositoryIntelligenceService service = new RepositoryIntelligenceService(null, null, null);
    List<RepositoryIntelligenceService.IndexedChunk> chunks = service.indexWorkspace(tempDir);

    assertFalse(chunks.isEmpty());
    assertTrue(chunks.stream().anyMatch(chunk -> chunk.path().contains("app.java")));
  }

  @Test
  void buildsPromptContextWithRelevantFileSnippets() throws Exception {
    Files.createDirectories(tempDir.resolve("src"));
    Files.writeString(tempDir.resolve("src/auth.ts"), "export function login() { return 'ok'; }\n");

    RepositoryIntelligenceService service = new RepositoryIntelligenceService(null, null, null);
    service.indexWorkspace(tempDir);
    String context = service.buildPromptContext("How does login work?", tempDir);

    assertTrue(context.contains("auth.ts"));
    assertTrue(context.contains("login"));
  }
}
