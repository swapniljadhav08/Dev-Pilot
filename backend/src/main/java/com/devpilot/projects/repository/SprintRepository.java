package com.devpilot.projects.repository;

import com.devpilot.projects.model.Sprint;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SprintRepository extends JpaRepository<Sprint, String> {
  List<Sprint> findByProjectId(String projectId);
}
