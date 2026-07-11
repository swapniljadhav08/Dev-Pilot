package com.devpilot.workitems.repository;

import com.devpilot.workitems.model.WorkItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkItemRepository extends JpaRepository<WorkItem, String> {
  List<WorkItem> findByProjectId(String projectId);
}
