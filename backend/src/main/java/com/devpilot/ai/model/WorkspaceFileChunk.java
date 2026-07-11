package com.devpilot.ai.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "workspace_file_chunks", indexes = {
    @Index(name = "idx_wfc_workspace", columnList = "workspace_path"),
    @Index(name = "idx_wfc_file", columnList = "file_path")
})
public class WorkspaceFileChunk {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(name = "workspace_path", nullable = false)
  private String workspacePath;

  @Column(name = "file_path", nullable = false)
  private String filePath;

  @Column(name = "content", nullable = false, length = 10000)
  private String content;

  @Column(name = "chunk_size", nullable = false)
  private int chunkSize;

  @Column(name = "embedding", nullable = false, length = 10000)
  private String embeddingJson; // JSON serialization of Map<String, Double>

  @Column(name = "file_hash", nullable = false, length = 64)
  private String fileHash;

  @Column(name = "index_version", nullable = false, length = 50)
  private String indexVersion;

  @Column(name = "last_indexed", nullable = false)
  private Instant lastIndexed = Instant.now();

  public WorkspaceFileChunk() {}

  public WorkspaceFileChunk(String workspacePath, String filePath, String content, int chunkSize, String embeddingJson,
      String fileHash, String indexVersion) {
    this.workspacePath = workspacePath;
    this.filePath = filePath;
    this.content = content;
    this.chunkSize = chunkSize;
    this.embeddingJson = embeddingJson;
    this.fileHash = fileHash;
    this.indexVersion = indexVersion;
    this.lastIndexed = Instant.now();
  }

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }

  public String getWorkspacePath() { return workspacePath; }
  public void setWorkspacePath(String workspacePath) { this.workspacePath = workspacePath; }

  public String getFilePath() { return filePath; }
  public void setFilePath(String filePath) { this.filePath = filePath; }

  public String getContent() { return content; }
  public void setContent(String content) { this.content = content; }

  public int getChunkSize() { return chunkSize; }
  public void setChunkSize(int chunkSize) { this.chunkSize = chunkSize; }

  public String getEmbeddingJson() { return embeddingJson; }
  public void setEmbeddingJson(String embeddingJson) { this.embeddingJson = embeddingJson; }

  public String getFileHash() { return fileHash; }
  public void setFileHash(String fileHash) { this.fileHash = fileHash; }

  public String getIndexVersion() { return indexVersion; }
  public void setIndexVersion(String indexVersion) { this.indexVersion = indexVersion; }

  public Instant getLastIndexed() { return lastIndexed; }
  public void setLastIndexed(Instant lastIndexed) { this.lastIndexed = lastIndexed; }
}
