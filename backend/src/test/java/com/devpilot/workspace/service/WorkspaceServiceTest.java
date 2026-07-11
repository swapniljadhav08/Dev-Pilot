package com.devpilot.workspace.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class WorkspaceServiceTest {

  @TempDir
  Path tempDir;

  @Test
  void listsFilesFromWorkspaceRoot() throws Exception {
    Files.createDirectories(tempDir.resolve("src"));
    Files.writeString(tempDir.resolve("src/app.java"), "class App {}\n");

    WorkspaceService service = new WorkspaceService();
    var files = service.listFiles(tempDir.toString());

    assertEquals(2, files.size());
    assertTrue(files.stream().anyMatch(file -> file.path().contains("src")));
    assertTrue(files.stream().anyMatch(file -> file.path().contains("src/app.java")));
  }
}
