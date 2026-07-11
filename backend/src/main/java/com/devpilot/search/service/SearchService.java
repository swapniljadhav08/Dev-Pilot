package com.devpilot.search.service;

import com.devpilot.docs.model.DocPage;
import com.devpilot.docs.repository.DocPageRepository;
import com.devpilot.repositories.model.ProjectRepositoryLink;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.workitems.model.WorkItem;
import com.devpilot.workitems.repository.WorkItemRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

/**
 * Global search service optimized for enterprise scale.
 * Queries are executed natively on the database utilizing PostgreSQL Full-Text Search.
 * Parallel execution is managed via virtual threads (applicationTaskExecutor).
 */
@Service
public class SearchService {

  private static final Logger log = LoggerFactory.getLogger(SearchService.class);

  private final WorkItemRepository workItemRepository;
  private final DocPageRepository docPageRepository;
  private final ProjectRepositoryLinkRepository repoLinkRepository;
  private final Executor taskExecutor;

  public SearchService(
      WorkItemRepository workItemRepository,
      DocPageRepository docPageRepository,
      ProjectRepositoryLinkRepository repoLinkRepository,
      @Qualifier("applicationTaskExecutor") Executor taskExecutor) {
    this.workItemRepository = workItemRepository;
    this.docPageRepository = docPageRepository;
    this.repoLinkRepository = repoLinkRepository;
    this.taskExecutor = taskExecutor;
  }

  public Map<String, Object> search(String query, String category) {
    Map<String, Object> results = new java.util.LinkedHashMap<>();

    if (query == null || query.isBlank()) {
      results.put("workItems", List.of());
      results.put("docs", List.of());
      results.put("repositories", List.of());
      return results;
    }

    // Clean up query for plainto_tsquery compatibility
    String cleanedQuery = query.trim();

    CompletableFuture<List<Map<String, Object>>> wiFuture = null;
    CompletableFuture<List<Map<String, Object>>> docFuture = null;
    CompletableFuture<List<Map<String, Object>>> repoFuture = null;

    boolean searchAll = "all".equalsIgnoreCase(category);

    if (searchAll || "workitems".equalsIgnoreCase(category)) {
      wiFuture = CompletableFuture.supplyAsync(() -> {
        List<Map<String, Object>> list = new ArrayList<>();
        for (WorkItem wi : workItemRepository.searchNative(cleanedQuery)) {
          var item = new java.util.HashMap<String, Object>();
          item.put("id", wi.getId());
          item.put("type", "workitem");
          item.put("title", wi.getTitle());
          item.put("description", wi.getDescription() != null ? truncate(wi.getDescription(), 120) : "");
          item.put("status", wi.getStatus());
          item.put("priority", wi.getPriority());
          list.add(item);
        }
        return list;
      }, taskExecutor);
    }

    if (searchAll || "docs".equalsIgnoreCase(category)) {
      docFuture = CompletableFuture.supplyAsync(() -> {
        List<Map<String, Object>> list = new ArrayList<>();
        for (DocPage dp : docPageRepository.searchNative(cleanedQuery)) {
          var item = new java.util.HashMap<String, Object>();
          item.put("id", dp.getId());
          item.put("type", "doc");
          item.put("title", dp.getTitle());
          item.put("description", truncate(dp.getContent(), 120));
          item.put("projectId", dp.getProjectId());
          list.add(item);
        }
        return list;
      }, taskExecutor);
    }

    if (searchAll || "repositories".equalsIgnoreCase(category)) {
      repoFuture = CompletableFuture.supplyAsync(() -> {
        List<Map<String, Object>> list = new ArrayList<>();
        for (ProjectRepositoryLink link : repoLinkRepository.searchNative(cleanedQuery)) {
          var item = new java.util.HashMap<String, Object>();
          item.put("id", link.getId());
          item.put("type", "repository");
          item.put("title", link.getOwner() + "/" + link.getName());
          item.put("description", link.getProvider() + " · " + link.getSyncStatus());
          item.put("projectId", link.getProjectId());
          list.add(item);
        }
        return list;
      }, taskExecutor);
    }

    // Wait and gather results
    try {
      if (wiFuture != null) {
        results.put("workItems", wiFuture.join());
      } else {
        results.put("workItems", List.of());
      }

      if (docFuture != null) {
        results.put("docs", docFuture.join());
      } else {
        results.put("docs", List.of());
      }

      if (repoFuture != null) {
        results.put("repositories", repoFuture.join());
      } else {
        results.put("repositories", List.of());
      }
    } catch (Exception e) {
      log.error("Global search failed for query [{}]: {}", query, e.getMessage(), e);
      throw new RuntimeException("Search failed due to internal error", e);
    }

    return results;
  }

  private String truncate(String text, int maxLen) {
    if (text == null) return "";
    return text.length() <= maxLen ? text : text.substring(0, maxLen) + "…";
  }
}
