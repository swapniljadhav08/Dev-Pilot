package com.devpilot.docs.repository;

import com.devpilot.docs.model.DocVersion;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DocVersionRepository extends JpaRepository<DocVersion, String> {
  List<DocVersion> findByPageIdOrderByVersionNumberDesc(String pageId);
}
