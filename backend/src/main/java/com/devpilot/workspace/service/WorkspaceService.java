package com.devpilot.workspace.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class WorkspaceService {

  private static final Logger log = LoggerFactory.getLogger(WorkspaceService.class);

  public List<FileNode> listFiles(String workspacePath) {
    Path root = resolveWorkspaceRoot(workspacePath);
    if (!Files.exists(root)) {
      return List.of();
    }

    List<FileNode> nodes = new ArrayList<>();
    try (Stream<Path> stream = Files.walk(root, 3)) {
      stream.forEach(path -> {
        if (path.equals(root)) {
          return;
        }
        Path relative = root.relativize(path);
        String relativePath = relative.toString().replace("\\", "/");
        if (isIgnored(relativePath)) {
          return;
        }
        nodes.add(new FileNode(
            path.getFileName().toString(),
            relativePath,
            Files.isDirectory(path),
            Files.isDirectory(path) ? 0L : getFileSize(path)
        ));
      });
      nodes.sort(Comparator.comparing(FileNode::isDirectory).reversed().thenComparing(FileNode::path));
      return nodes;
    } catch (IOException e) {
      log.warn("Unable to list workspace files for {}", root, e);
      return List.of();
    }
  }

  public String readFile(String workspacePath, String requestedPath) {
    Path root = resolveWorkspaceRoot(workspacePath);
    Path filePath = root.resolve(requestedPath).normalize();
    if (!filePath.startsWith(root)) {
      throw new IllegalArgumentException("Workspace path is outside the permitted directory");
    }
    if (!Files.exists(filePath) || Files.isDirectory(filePath)) {
      throw new IllegalArgumentException("File not found");
    }
    try {
      return Files.readString(filePath);
    } catch (IOException e) {
      log.warn("Unable to read workspace file {}", filePath, e);
      throw new IllegalStateException("Unable to read file", e);
    }
  }

  public void writeFile(String workspacePath, String requestedPath, String content) {
    Path root = resolveWorkspaceRoot(workspacePath);
    Path filePath = root.resolve(requestedPath).normalize();
    if (!filePath.startsWith(root)) {
      throw new IllegalArgumentException("Workspace path is outside the permitted directory");
    }
    try {
      Files.createDirectories(filePath.getParent());
      Files.writeString(filePath, content);
    } catch (IOException e) {
      log.warn("Unable to write workspace file {}", filePath, e);
      throw new IllegalStateException("Unable to write file", e);
    }
  }

  private Path resolveWorkspaceRoot(String workspacePath) {
    if (workspacePath != null && !workspacePath.isBlank()) {
      Path path = Path.of(workspacePath);
      if (path.isAbsolute()) {
        return path;
      }
      return Path.of(System.getProperty("user.dir")).resolve(path);
    }
    return Path.of(System.getProperty("user.dir"));
  }

  private boolean isIgnored(String relativePath) {
    return relativePath.contains(".git/") || relativePath.startsWith(".git")
        || relativePath.contains("node_modules/") || relativePath.startsWith("node_modules")
        || relativePath.contains("target/") || relativePath.startsWith("target")
        || relativePath.contains(".output/") || relativePath.startsWith(".output");
  }

  private long getFileSize(Path path) {
    try {
      return Files.size(path);
    } catch (IOException e) {
      log.debug("Unable to determine size for {}", path, e);
      return 0L;
    }
  }

  public record FileNode(String name, String path, boolean isDirectory, long size) {}
}
