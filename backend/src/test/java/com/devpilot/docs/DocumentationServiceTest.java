package com.devpilot.docs;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.devpilot.auth.repository.UserRepository;
import com.devpilot.docs.service.DocumentationService;
import org.junit.jupiter.api.Test;

class DocumentationServiceTest {

  @Test
  void generatesReadmeFromProjectMetadata() {
    DocumentationService service = new DocumentationService(null, null, null, null);

    String readme = service.generateReadme("Launchpad", "A delivery workspace for product teams.");

    assertTrue(readme.contains("Launchpad"));
    assertTrue(readme.contains("A delivery workspace for product teams."));
  }

  @Test
  void generatesArchitectureNotesForProjects() {
    DocumentationService service = new DocumentationService(null, null, null, null);

    String architecture = service.generateArchitectureNotes("Launchpad", "A delivery workspace");

    assertTrue(architecture.contains("Architecture"));
    assertTrue(architecture.contains("Launchpad"));
  }
}
