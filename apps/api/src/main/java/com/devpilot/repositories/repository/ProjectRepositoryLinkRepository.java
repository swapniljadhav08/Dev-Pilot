package com.devpilot.repositories.repository;

import com.devpilot.repositories.model.ProjectRepositoryLink;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepositoryLinkRepository extends JpaRepository<ProjectRepositoryLink, String> {
  List<ProjectRepositoryLink> findByProjectId(String projectId);
  Optional<ProjectRepositoryLink> findByProjectIdAndRepositoryId(String projectId, String repositoryId);
}
