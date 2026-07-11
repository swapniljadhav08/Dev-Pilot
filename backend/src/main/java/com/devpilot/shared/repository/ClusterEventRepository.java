package com.devpilot.shared.repository;

import com.devpilot.shared.model.ClusterEvent;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface ClusterEventRepository extends JpaRepository<ClusterEvent, String> {

  List<ClusterEvent> findByCreatedAtAfterOrderByCreatedAtAsc(Instant timestamp);

  @Modifying
  @Transactional
  @Query("DELETE FROM ClusterEvent ce WHERE ce.expiresAt < :threshold")
  void deleteOlderThan(@Param("threshold") Instant threshold);
}
