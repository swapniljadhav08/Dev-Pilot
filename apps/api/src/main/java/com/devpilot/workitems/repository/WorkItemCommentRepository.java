package com.devpilot.workitems.repository;

import com.devpilot.workitems.model.WorkItemComment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkItemCommentRepository extends JpaRepository<WorkItemComment, String> {
  List<WorkItemComment> findByWorkItemIdOrderByCreatedAtAsc(String workItemId);
}
