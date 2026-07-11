package com.devpilot.auth.repository;

import com.devpilot.auth.model.ProjectRole;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRoleRepository extends JpaRepository<ProjectRole, String> {
  Optional<ProjectRole> findByUserIdAndProjectId(String userId, String projectId);
  List<ProjectRole> findByUserId(String userId);
  List<ProjectRole> findByProjectId(String projectId);
}
