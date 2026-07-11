package com.devpilot.repositories.service;

import com.devpilot.repositories.model.ProjectRepositoryLink;
import com.devpilot.repositories.model.RepositoryConnection;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.repositories.repository.RepositoryConnectionRepository;
import com.devpilot.shared.repository.DistributedLockRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Scheduled repository synchronization engine.
 * Employs PostgreSQL-backed Distributed Locks to ensure only one instance executes
 * sync tasks in a clustered deployment. Optimizes queries to avoid N+1 issues.
 */
@Service
public class RepositorySyncScheduler {

  private static final Logger log = LoggerFactory.getLogger(RepositorySyncScheduler.class);

  private final ProjectRepositoryLinkRepository projectRepositoryLinkRepository;
  private final RepositoryConnectionRepository repositoryConnectionRepository;
  private final RepositorySyncService repositorySyncService;
  private final DistributedLockRepository lockRepository;
  private final String instanceId;

  public RepositorySyncScheduler(
      ProjectRepositoryLinkRepository projectRepositoryLinkRepository,
      RepositoryConnectionRepository repositoryConnectionRepository,
      RepositorySyncService repositorySyncService,
      DistributedLockRepository lockRepository) {
    this.projectRepositoryLinkRepository = projectRepositoryLinkRepository;
    this.repositoryConnectionRepository = repositoryConnectionRepository;
    this.repositorySyncService = repositorySyncService;
    this.lockRepository = lockRepository;
    this.instanceId = UUID.randomUUID().toString();
  }

  @Scheduled(fixedRate = 300000) // Run every 5 minutes
  public void runSync() {
    Instant now = Instant.now();
    Instant expiresAt = now.plusSeconds(280); // Lock expires slightly before next schedule trigger

    // Try to acquire distributed lock
    int acquired = lockRepository.acquireLock("repository-sync-lock", instanceId, expiresAt, now);
    if (acquired == 0) {
      log.debug("Sync lock occupied by another cluster instance. Skipping execution.");
      return;
    }

    log.info("Acquired sync lock. Running scheduled repository sync (Instance: {})...", instanceId);

    try {
      List<ProjectRepositoryLink> links = projectRepositoryLinkRepository.findAll();
      if (links.isEmpty()) {
        return;
      }

      // Optimize: Fetch all connections once to prevent N+1 query issue inside the loop
      List<RepositoryConnection> connections = repositoryConnectionRepository.findAll();

      for (ProjectRepositoryLink link : links) {
        String ownerId = connections.stream()
            .filter(c -> c.getProvider().equalsIgnoreCase(link.getProvider()))
            .map(RepositoryConnection::getOwnerId)
            .findFirst()
            .orElse(null);

        try {
          repositorySyncService.syncSnapshot(link, ownerId);
        } catch (Exception e) {
          log.error("Failed to sync snapshot for repository link [id={}]: {}", link.getId(), e.getMessage());
        }
      }
    } finally {
      // Release lock on completion
      try {
        lockRepository.releaseLock("repository-sync-lock", instanceId);
        log.info("Released sync lock (Instance: {}).", instanceId);
      } catch (Exception e) {
        log.error("Error releasing sync lock: {}", e.getMessage());
      }
    }
  }
}
