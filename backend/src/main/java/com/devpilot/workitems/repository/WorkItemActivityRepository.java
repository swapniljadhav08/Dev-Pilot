package com.devpilot.workitems.repository;

import com.devpilot.workitems.model.WorkItemActivity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkItemActivityRepository extends JpaRepository<WorkItemActivity, String> {
  List<WorkItemActivity> findByWorkItemIdOrderByCreatedAtDesc(String workItemId);
}
