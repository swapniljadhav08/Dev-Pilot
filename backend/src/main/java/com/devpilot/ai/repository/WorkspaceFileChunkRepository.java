package com.devpilot.ai.repository;

import com.devpilot.ai.model.WorkspaceFileChunk;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WorkspaceFileChunkRepository extends JpaRepository<WorkspaceFileChunk, String> {
  List<WorkspaceFileChunk> findByWorkspacePath(String workspacePath);
  void deleteByWorkspacePath(String workspacePath);
}
