package com.devpilot.projects.repository;

import com.devpilot.projects.model.Epic;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EpicRepository extends JpaRepository<Epic, String> {
  List<Epic> findByProjectId(String projectId);
}
