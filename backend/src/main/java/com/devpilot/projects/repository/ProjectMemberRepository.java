package com.devpilot.projects.repository;

import com.devpilot.projects.model.ProjectMember;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProjectMemberRepository extends JpaRepository<ProjectMember, String> {
  List<ProjectMember> findByProjectId(String projectId);
  Optional<ProjectMember> findByProjectIdAndUserId(String projectId, String userId);
}
