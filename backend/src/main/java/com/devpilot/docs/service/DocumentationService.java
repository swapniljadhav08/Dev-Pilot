package com.devpilot.docs.service;

import com.devpilot.auth.model.User;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.projects.repository.ProjectRepository;
import com.devpilot.repositories.repository.ProjectRepositoryLinkRepository;
import com.devpilot.repositories.repository.RepositorySnapshotRepository;
import com.devpilot.shared.util.SecurityUtils;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
@SuppressWarnings("unused")
public class DocumentationService {

  private final ProjectRepository projectRepository;
  private final ProjectRepositoryLinkRepository projectRepositoryLinkRepository;
  private final RepositorySnapshotRepository repositorySnapshotRepository;
  private final UserRepository userRepository;

  public DocumentationService(
      ProjectRepository projectRepository,
      ProjectRepositoryLinkRepository projectRepositoryLinkRepository,
      RepositorySnapshotRepository repositorySnapshotRepository,
      UserRepository userRepository) {
    this.projectRepository = projectRepository;
    this.projectRepositoryLinkRepository = projectRepositoryLinkRepository;
    this.repositorySnapshotRepository = repositorySnapshotRepository;
    this.userRepository = userRepository;
  }

  public String generateReadme(String projectName, String description) {
    return "# " + projectName + "\n\n" +
      description + "\n\n" +
      "## Overview\n\n" +
      "This project uses DevPilot AI as a modular monolith foundation for planning, implementation, and delivery.\n\n" +
      "## Getting started\n\n" +
      "1. Start the backend and frontend services.\n" +
      "2. Create an organization and project.\n" +
      "3. Link repositories and review workspace intelligence.\n\n" +
      "## Notes\n\n" +
      "- Keep documentation close to the code.\n" +
      "- Update the wiki when architecture decisions change.\n";
  }

  public String generateApiDoc(String moduleName, String endpointSummary) {
    return "# " + moduleName + " API\n\n" +
      endpointSummary + "\n\n" +
      "## Endpoints\n\n" +
      "- GET /api/health\n" +
      "- POST /api/ai/chat\n" +
      "- GET /api/projects\n" +
      "- GET /api/repositories/projects/{projectId}\n";
  }

  public String generateArchitectureNotes(String projectName, String summary) {
    return "# Architecture Notes\n\n" +
      "## Project\n\n" +
      projectName + " - " + summary + "\n\n" +
      "## Structure\n\n" +
      "- Backend modules: auth, organizations, projects, work items, repositories, AI.\n" +
      "- Frontend routes: dashboard, projects, repositories, workspace, and docs.\n" +
      "- Storage: PostgreSQL-backed domain model with local repository intelligence indexing.\n";
  }

  public String generateClassDoc(String className, String purpose) {
    return "# " + className + "\n\n" +
      purpose + "\n\n" +
      "## Responsibilities\n\n" +
      "- Coordinate the module lifecycle.\n" +
      "- Expose simple service methods for application use.\n" +
      "- Keep implementation details local to the module.\n";
  }

  public String generateMethodDoc(String methodName, String behavior) {
    return "## " + methodName + "\n\n" +
      behavior + "\n\n" +
      "This method is intentionally small and focused on a single capability.\n";
  }

  public String generateDecisionPage(String title, String rationale) {
    return "# " + title + "\n\n" +
      "## Decision\n\n" +
      rationale + "\n\n" +
      "## Consequences\n\n" +
      "- Minimal implementation footprint.\n" +
      "- No external services required for MVP.\n" +
      "- Easy to evolve when the product matures.\n";
  }

  public List<String> searchDocs(String query, List<String> docs) {
    if (query == null || query.isBlank()) {
      return docs.stream().limit(5).toList();
    }
    String normalized = query.toLowerCase();
    return docs.stream()
      .filter(doc -> doc.toLowerCase().contains(normalized))
      .limit(10)
      .toList();
  }

  public List<String> chunkMarkdown(String markdown) {
    if (markdown == null || markdown.isBlank()) {
      return List.of();
    }
    List<String> chunks = new ArrayList<>();
    for (String line : markdown.split("\\n")) {
      if (!line.isBlank()) {
        chunks.add(line);
      }
    }
    return chunks;
  }

  public Optional<User> currentUser() {
    UserPrincipal principal = SecurityUtils.currentPrincipal().orElse(null);
    if (principal == null) {
      return Optional.empty();
    }
    return userRepository.findByEmail(principal.getEmail());
  }
}
