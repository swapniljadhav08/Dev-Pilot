package com.devpilot.ai.service;

import com.devpilot.ai.model.WorkspaceFileChunk;
import com.devpilot.ai.repository.WorkspaceFileChunkRepository;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.repositories.repository.RepositorySnapshotRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executor;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@SuppressWarnings({"null", "unused"})
public class RepositoryIntelligenceService {

  private static final Logger log = LoggerFactory.getLogger(RepositoryIntelligenceService.class);

  private final ProjectRepository projectRepository;
  private final ProjectRepositoryLinkRepository projectRepositoryLinkRepository;
  private final RepositorySnapshotRepository repositorySnapshotRepository;
  private final WorkspaceFileChunkRepository chunkRepository;
  private final Executor taskExecutor;
  private final ObjectMapper objectMapper;

  // Track workspace indexing states to prevent concurrent indexing
  private final Set<String> activeIndexingWorkspaces = ConcurrentHashMap.newKeySet();
  private final Map<String, Instant> lastIndexedTimestamps = new ConcurrentHashMap<>();

  public RepositoryIntelligenceService(
      ProjectRepository projectRepository,
      ProjectRepositoryLinkRepository projectRepositoryLinkRepository,
      RepositorySnapshotRepository repositorySnapshotRepository,
      WorkspaceFileChunkRepository chunkRepository,
      @Qualifier("applicationTaskExecutor") Executor taskExecutor,
      ObjectMapper objectMapper) {
    this.projectRepository = projectRepository;
    this.projectRepositoryLinkRepository = projectRepositoryLinkRepository;
    this.repositorySnapshotRepository = repositorySnapshotRepository;
    this.chunkRepository = chunkRepository;
    this.taskExecutor = taskExecutor;
    this.objectMapper = objectMapper;
  }

  public List<IndexedChunk> indexWorkspace(Path workspaceRoot) {
    if (workspaceRoot == null || !Files.exists(workspaceRoot)) {
      return new ArrayList<>();
    }

    String workspacePathStr = workspaceRoot.normalize().toAbsolutePath().toString();

    // Fetch existing chunks from DB
    List<WorkspaceFileChunk> dbChunks = chunkRepository.findByWorkspacePath(workspacePathStr);

    Instant lastIndexed = lastIndexedTimestamps.get(workspacePathStr);
    boolean cacheExpired = lastIndexed == null || Duration.between(lastIndexed, Instant.now()).toSeconds() > 120;

    if (dbChunks.isEmpty()) {
      // First-time index: execute synchronously so the user gets immediate results
      log.info("Performing initial synchronous indexing for workspace: {}", workspacePathStr);
      doIndexWorkspace(workspaceRoot, workspacePathStr);
      dbChunks = chunkRepository.findByWorkspacePath(workspacePathStr);
    } else if (cacheExpired && !activeIndexingWorkspaces.contains(workspacePathStr)) {
      // Trigger background asynchronous re-indexing to avoid blocking the HTTP thread
      activeIndexingWorkspaces.add(workspacePathStr);
      log.info("Triggering background asynchronous re-indexing for workspace: {}", workspacePathStr);
      taskExecutor.execute(() -> {
        try {
          doIndexWorkspace(workspaceRoot, workspacePathStr);
        } finally {
          activeIndexingWorkspaces.remove(workspacePathStr);
        }
      });
    }

    return dbChunks.stream()
        .map(c -> new IndexedChunk(c.getFilePath(), c.getContent(), c.getChunkSize(), deserializeEmbedding(c.getEmbeddingJson())))
        .collect(Collectors.toList());
  }

  @Transactional
  protected void doIndexWorkspace(Path workspaceRoot, String workspacePathStr) {
    try {
      List<WorkspaceFileChunk> newChunks = new ArrayList<>();
      try (Stream<Path> stream = Files.walk(workspaceRoot)) {
        stream.filter(Files::isRegularFile)
            .filter(path -> !path.toString().contains("node_modules"))
            .filter(path -> !path.toString().contains("target"))
            .filter(path -> !path.toString().contains(".git"))
            .filter(this::isTextFile)
            .sorted(Comparator.comparing(path -> path.toString().toLowerCase(Locale.ROOT)))
            .forEach(path -> {
              try {
                String content = Files.readString(path);
                if (content.isBlank()) return;

                String relativePath = workspaceRoot.relativize(path).toString().replace('\\', '/');
                String chunkText = content.length() > 2500 ? content.substring(0, 2500) : content;
                Map<String, Double> embedding = buildEmbedding(chunkText);
                String embeddingJson = serializeEmbedding(embedding);
                String fileHash = computeFileHash(content);

                newChunks.add(new WorkspaceFileChunk(
                    workspacePathStr,
                    relativePath,
                    chunkText,
                    content.length(),
                    embeddingJson,
                    fileHash,
                    "v1"
                ));
              } catch (IOException e) {
                log.warn("Failed to read workspace file {}", path, e);
              }
            });
      }

      // Update database atomically
      chunkRepository.deleteByWorkspacePath(workspacePathStr);
      if (!newChunks.isEmpty()) {
        chunkRepository.saveAll(newChunks);
      }
      lastIndexedTimestamps.put(workspacePathStr, Instant.now());
      log.info("Workspace indexing complete for: {} ({} chunks persisted)", workspacePathStr, newChunks.size());
    } catch (IOException e) {
      log.error("Failed to index workspace: {}", workspacePathStr, e);
    }
  }

  public String buildPromptContext(String question, Path workspaceRoot) {
    List<IndexedChunk> indexed = indexWorkspace(workspaceRoot);
    if (indexed.isEmpty()) {
      return "No repository context available yet.";
    }

    List<IndexedChunk> relevant = rankChunks(question, indexed);
    StringBuilder builder = new StringBuilder();
    builder.append("You are helping with the DevPilot workspace.\n");
    builder.append("Question: ").append(question).append("\n\n");
    builder.append("Relevant repository context:\n");
    for (IndexedChunk chunk : relevant) {
      builder.append("- File: ").append(chunk.path()).append("\n");
      builder.append(chunk.text()).append("\n\n");
    }
    return builder.toString();
  }

  public List<String> findRelevantPaths(String question, Path workspaceRoot) {
    List<IndexedChunk> indexed = indexWorkspace(workspaceRoot);
    if (indexed.isEmpty()) {
      return List.of();
    }
    return rankChunks(question, indexed).stream().map(IndexedChunk::path).toList();
  }

  public record IndexedChunk(String path, String text, int size, Map<String, Double> embedding) {}

  private List<IndexedChunk> rankChunks(String question, List<IndexedChunk> indexed) {
    Map<String, Integer> documentFrequencies = computeDocumentFrequencies(indexed);
    Map<String, Double> queryEmbedding = buildEmbedding(question);

    return indexed.stream()
      .map(chunk -> new ScoredChunk(chunk, scoreChunk(queryEmbedding, chunk.embedding(), chunk.text(), documentFrequencies)))
      .filter(scoredChunk -> scoredChunk.score > 0.0)
      .sorted(Comparator.comparingDouble(ScoredChunk::score).reversed())
      .limit(5)
      .map(ScoredChunk::chunk)
      .toList();
  }

  private double scoreChunk(
    Map<String, Double> queryEmbedding,
    Map<String, Double> chunkEmbedding,
    String text,
    Map<String, Integer> documentFrequencies
  ) {
    double numerator = 0.0;
    double queryMagnitude = 0.0;
    double chunkMagnitude = 0.0;

    for (Map.Entry<String, Double> entry : queryEmbedding.entrySet()) {
      double queryWeight = entry.getValue();
      double chunkWeight = chunkEmbedding.getOrDefault(entry.getKey(), 0.0);
      numerator += queryWeight * chunkWeight;
      queryMagnitude += queryWeight * queryWeight;
      chunkMagnitude += chunkWeight * chunkWeight;
    }

    for (Map.Entry<String, Double> entry : chunkEmbedding.entrySet()) {
      chunkMagnitude += entry.getValue() * entry.getValue();
    }

    for (Map.Entry<String, Double> entry : queryEmbedding.entrySet()) {
      if (documentFrequencies.containsKey(entry.getKey())) {
        queryMagnitude += entry.getValue() * entry.getValue();
      }
    }

    double denominator = Math.sqrt(queryMagnitude) * Math.sqrt(chunkMagnitude);
    if (denominator == 0.0) {
      return 0.0;
    }

    double similarity = numerator / denominator;
    if (text != null && text.toLowerCase(Locale.ROOT).contains("class") && similarity > 0.0) {
      similarity += 0.05;
    }
    return similarity;
  }

  private Map<String, Integer> computeDocumentFrequencies(List<IndexedChunk> indexed) {
    Map<String, Integer> frequencies = new HashMap<>();
    for (IndexedChunk chunk : indexed) {
      for (String token : tokenize(chunk.text())) {
        frequencies.merge(token, 1, Integer::sum);
      }
    }
    return frequencies;
  }

  private Map<String, Double> buildEmbedding(String text) {
    Map<String, Double> embedding = new HashMap<>();
    for (String token : tokenize(text)) {
      embedding.merge(token, 1.0, Double::sum);
    }
    return embedding;
  }

  private List<String> tokenize(String text) {
    if (text == null || text.isBlank()) {
      return List.of();
    }
    return Stream.of(text.toLowerCase(Locale.ROOT).split("[^a-z0-9]+"))
      .filter(token -> token.length() > 2)
      .toList();
  }

  private String computeFileHash(String content) {
    try {
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      byte[] hash = digest.digest(content.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(hash);
    } catch (NoSuchAlgorithmException e) {
      log.warn("Unable to compute file hash; falling back to empty checksum", e);
      return "";
    }
  }

  private boolean isTextFile(Path path) {
    String fileName = path.getFileName().toString().toLowerCase(Locale.ROOT);
    return fileName.endsWith(".java")
      || fileName.endsWith(".kt")
      || fileName.endsWith(".ts")
      || fileName.endsWith(".tsx")
      || fileName.endsWith(".js")
      || fileName.endsWith(".jsx")
      || fileName.endsWith(".json")
      || fileName.endsWith(".md")
      || fileName.endsWith(".yml")
      || fileName.endsWith(".yaml")
      || fileName.endsWith(".xml")
      || fileName.endsWith(".properties")
      || fileName.endsWith(".sql")
      || fileName.endsWith(".css")
      || fileName.endsWith(".scss")
      || fileName.endsWith(".html");
  }

  // ─── JSON Serialization Helpers ──────────────────────────────────────────────

  private String serializeEmbedding(Map<String, Double> embedding) {
    try {
      return objectMapper.writeValueAsString(embedding);
    } catch (IOException e) {
      log.error("Failed to serialize embedding map to JSON", e);
      return "{}";
    }
  }

  private Map<String, Double> deserializeEmbedding(String json) {
    try {
      return objectMapper.readValue(json, new TypeReference<Map<String, Double>>() {});
    } catch (IOException e) {
      log.error("Failed to deserialize embedding JSON to map", e);
      return Collections.emptyMap();
    }
  }

  private record ScoredChunk(IndexedChunk chunk, double score) {}
}
