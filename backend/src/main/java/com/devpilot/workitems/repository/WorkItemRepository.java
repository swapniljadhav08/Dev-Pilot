package com.devpilot.workitems.repository;

import com.devpilot.workitems.model.WorkItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkItemRepository extends JpaRepository<WorkItem, String> {
  List<WorkItem> findByProjectId(String projectId);
  List<WorkItem> findBySprintId(String sprintId);

  @org.springframework.data.jpa.repository.Query(value =
      "SELECT * FROM work_items " +
      "WHERE to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '')) @@ plainto_tsquery('english', :query)",
      nativeQuery = true)
  List<WorkItem> searchNative(@org.springframework.data.repository.query.Param("query") String query);
}
