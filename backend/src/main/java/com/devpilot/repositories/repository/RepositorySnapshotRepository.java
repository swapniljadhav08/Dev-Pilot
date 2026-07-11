package com.devpilot.repositories.repository;

import com.devpilot.repositories.model.RepositorySnapshot;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RepositorySnapshotRepository extends JpaRepository<RepositorySnapshot, String> {
  Optional<RepositorySnapshot> findFirstByRepositoryLinkIdOrderByCreatedAtDesc(String repositoryLinkId);
}
