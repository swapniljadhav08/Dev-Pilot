package com.devpilot.repositories.repository;

import com.devpilot.repositories.model.ProjectRepositoryLink;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepositoryLinkRepository extends JpaRepository<ProjectRepositoryLink, String> {
  List<ProjectRepositoryLink> findByProjectId(String projectId);
  Optional<ProjectRepositoryLink> findByProjectIdAndRepositoryId(String projectId, String repositoryId);

  @org.springframework.data.jpa.repository.Query(value =
      "SELECT * FROM project_repository_links " +
      "WHERE to_tsvector('english', coalesce(name, '') || ' ' || coalesce(owner, '')) @@ plainto_tsquery('english', :query)",
      nativeQuery = true)
  List<ProjectRepositoryLink> searchNative(@org.springframework.data.repository.query.Param("query") String query);
}
