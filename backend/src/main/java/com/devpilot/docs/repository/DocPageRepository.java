package com.devpilot.docs.repository;

import com.devpilot.docs.model.DocPage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DocPageRepository extends JpaRepository<DocPage, String> {
  List<DocPage> findByProjectId(String projectId);
  List<DocPage> findByProjectIdAndParentId(String projectId, String parentId);

  @org.springframework.data.jpa.repository.Query(value =
      "SELECT * FROM doc_pages " +
      "WHERE to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, '')) @@ plainto_tsquery('english', :query)",
      nativeQuery = true)
  List<DocPage> searchNative(@org.springframework.data.repository.query.Param("query") String query);
}
