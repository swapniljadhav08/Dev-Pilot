package com.devpilot.analytics.repository;

import com.devpilot.analytics.model.AnalyticsEvent;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AnalyticsEventRepository extends JpaRepository<AnalyticsEvent, String> {
  List<AnalyticsEvent> findByEntityTypeOrderByCreatedAtDesc(String entityType);
}
