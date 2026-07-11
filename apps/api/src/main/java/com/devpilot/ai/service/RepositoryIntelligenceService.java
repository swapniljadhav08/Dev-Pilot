package com.devpilot.ai.service;

import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.repositories.repository.RepositorySnapshotRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;

@Service
public class RepositoryIntelligenceService {

  private final ProjectRepository projectRepository;
  private final ProjectRepositoryLinkRepository projectRepositoryLinkRepository;
  private final RepositorySnapshotRepository repositorySnapshotRepository;

  private final List<IndexedChunk> chunks = new ArrayList<>();

  public RepositoryIntelligenceService(
    ProjectRepository projectRepository,
    ProjectRepositoryLinkRepository projectRepositoryLinkRepository,
    RepositorySnapshotRepository repositorySnapshotRepository
  ) {
    this.projectRepository = projectRepository;
    this.projectRepositoryLinkRepository = projectRepositoryLinkRepository;
    this.repositorySnapshotRepository = repositorySnapshotRepository;
  }

  public List<IndexedChunk> indexWorkspace(Path workspaceRoot) {
    chunks.clear();
    if (workspaceRoot == null || !Files.exists(workspaceRoot)) {
      return chunks;
    }

    try (Stream<Path> stream = Files.walk(workspaceRoot)) {
      stream.filter(Files::isRegularFile)
        .filter(path -> !path.toString().contains("node_modules"))
        .filter(path -> !path.toString().contains("target"))
        .filter(path -> !path.toString().contains(".git"))
        .filter(path -> isTextFile(path))
        .sorted(Comparator.comparing(path -> path.toString().toLowerCase(Locale.ROOT)))
        .forEach(path -> {
          try {
            String content = Files.readString(path);
            if (content.isBlank()) {
              return;
            }
            String relativePath = workspaceRoot.relativize(path).toString().replace('\\', '/');
            String chunkText = content.length() > 2500 ? content.substring(0, 2500) : content;
            chunks.add(new IndexedChunk(relativePath, chunkText, content.length(), buildEmbedding(chunkText)));
          } catch (IOException ignored) {
            // Intentionally ignored for MVP indexing.
          }
        });
    } catch (IOException ignored) {
      // Intentionally ignored for MVP indexing.
    }

    return new ArrayList<>(chunks);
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

  private record ScoredChunk(IndexedChunk chunk, double score) {}
}
