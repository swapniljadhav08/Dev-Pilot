package com.devpilot.analytics.service;

import com.devpilot.analytics.model.AnalyticsEvent;
import com.devpilot.analytics.repository.AnalyticsEventRepository;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.repositories.repository.RepositorySnapshotRepository;
import com.devpilot.workitems.repository.WorkItemRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AnalyticsService {

  private final AnalyticsEventRepository analyticsEventRepository;
  private final ProjectRepository projectRepository;
  private final WorkItemRepository workItemRepository;
  private final ProjectRepositoryLinkRepository projectRepositoryLinkRepository;
  private final RepositorySnapshotRepository repositorySnapshotRepository;

  public AnalyticsService(
    AnalyticsEventRepository analyticsEventRepository,
    ProjectRepository projectRepository,
    WorkItemRepository workItemRepository,
    ProjectRepositoryLinkRepository projectRepositoryLinkRepository,
    RepositorySnapshotRepository repositorySnapshotRepository
  ) {
    this.analyticsEventRepository = analyticsEventRepository;
    this.projectRepository = projectRepository;
    this.workItemRepository = workItemRepository;
    this.projectRepositoryLinkRepository = projectRepositoryLinkRepository;
    this.repositorySnapshotRepository = repositorySnapshotRepository;
  }

  public AnalyticsService(
    AnalyticsEventRepository analyticsEventRepository,
    ProjectRepository projectRepository,
    WorkItemRepository workItemRepository,
    ProjectRepositoryLinkRepository projectRepositoryLinkRepository
  ) {
    this(analyticsEventRepository, projectRepository, workItemRepository, projectRepositoryLinkRepository, null);
  }

  public AnalyticsSummary buildProjectSummary(int totalProjects, int activeProjects, int archivedProjects, int totalWorkItems) {
    double completionRatio = totalWorkItems > 0 ? Math.round((activeProjects * 100.0 / totalWorkItems) * 10.0) / 10.0 : 0.0;
    return new AnalyticsSummary(totalProjects, activeProjects, archivedProjects, totalWorkItems, completionRatio);
  }

  public void recordEvent(String eventType, String entityType, String entityId, String actorId, String metadata) {
    analyticsEventRepository.save(new AnalyticsEvent(eventType, entityType, entityId, actorId, metadata));
  }

  public List<AnalyticsEvent> recentEvents(String entityType) {
    return analyticsEventRepository.findByEntityTypeOrderByCreatedAtDesc(entityType);
  }

  public record AnalyticsSummary(int totalProjects, int activeProjects, int archivedProjects, int totalWorkItems, double completionRatio) {
    public int getTotalProjects() {
      return totalProjects;
    }

    public int getActiveProjects() {
      return activeProjects;
    }

    public int getArchivedProjects() {
      return archivedProjects;
    }

    public int getTotalWorkItems() {
      return totalWorkItems;
    }

    public double getCompletionRatio() {
      return completionRatio;
    }
  }
}
