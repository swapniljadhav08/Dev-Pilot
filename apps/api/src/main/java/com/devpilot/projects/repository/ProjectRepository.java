package com.devpilot.projects.repository;

import com.devpilot.projects.model.Project;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, String> {
  List<Project> findByOrganizationId(String organizationId);
}
