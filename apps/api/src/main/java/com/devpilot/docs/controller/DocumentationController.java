package com.devpilot.docs.controller;

import com.devpilot.docs.service.DocumentationService;
import com.devpilot.shared.dto.docs.DocumentationRequest;
import com.devpilot.shared.dto.docs.DocumentationResponse;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/docs")
public class DocumentationController {

  private final DocumentationService documentationService;

  public DocumentationController(DocumentationService documentationService) {
    this.documentationService = documentationService;
  }

  @PostMapping("/generate")
  public ResponseEntity<DocumentationResponse> generate(@RequestBody DocumentationRequest request) {
    String readme = documentationService.generateReadme(request.projectName(), request.description());
    String apiDoc = documentationService.generateApiDoc(request.moduleName(), request.endpointSummary());
    String architecture = documentationService.generateArchitectureNotes(request.projectName(), request.description());
    String classDoc = documentationService.generateClassDoc(request.className(), request.classPurpose());
    String methodDoc = documentationService.generateMethodDoc(request.methodName(), request.methodBehavior());
    String decision = documentationService.generateDecisionPage(request.decisionTitle(), request.decisionRationale());
    List<String> searchHits = documentationService.searchDocs(request.query(), List.of(readme, apiDoc, architecture, classDoc, methodDoc, decision));
    return ResponseEntity.ok(new DocumentationResponse(readme, apiDoc, architecture, classDoc, methodDoc, decision, searchHits));
  }

  @GetMapping("/health")
  public ResponseEntity<String> health() {
    return ResponseEntity.ok("docs-ready");
  }
}
