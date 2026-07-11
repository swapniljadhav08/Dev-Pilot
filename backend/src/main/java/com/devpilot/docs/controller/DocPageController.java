package com.devpilot.docs.controller;

import com.devpilot.docs.model.DocPage;
import com.devpilot.docs.model.DocVersion;
import com.devpilot.docs.repository.DocPageRepository;
import com.devpilot.docs.repository.DocVersionRepository;
import com.devpilot.shared.util.SecurityUtils;
import java.time.Instant;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/docs")
@SuppressWarnings("null")
public class DocPageController {

  private final DocPageRepository docPageRepository;
  private final DocVersionRepository docVersionRepository;

  public DocPageController(DocPageRepository docPageRepository, DocVersionRepository docVersionRepository) {
    this.docPageRepository = docPageRepository;
    this.docVersionRepository = docVersionRepository;
  }

  @GetMapping("/projects/{projectId}")
  public List<DocPage> listForProject(@PathVariable String projectId) {
    return docPageRepository.findByProjectId(projectId);
  }

  @GetMapping("/pages/{pageId}")
  public ResponseEntity<DocPage> getPage(@PathVariable String pageId) {
    return docPageRepository.findById(pageId)
      .map(ResponseEntity::ok)
      .orElse(ResponseEntity.notFound().build());
  }

  @PostMapping("/pages")
  public ResponseEntity<DocPage> createPage(@RequestBody CreateDocPageRequest request) {
    DocPage page = new DocPage(request.title(), request.content(), request.parentId(), request.projectId());
    DocPage saved = docPageRepository.save(page);
    
    String email = getAuthorEmail();
    docVersionRepository.save(new DocVersion(saved.getId(), saved.getContent(), 1, email));

    return ResponseEntity.ok(saved);
  }

  @PutMapping("/pages/{pageId}")
  public ResponseEntity<DocPage> updatePage(@PathVariable String pageId, @RequestBody UpdateDocPageRequest request) {
    return docPageRepository.findById(pageId)
      .map(page -> {
        page.setTitle(request.title());
        page.setContent(request.content());
        page.setParentId(request.parentId());
        page.setUpdatedAt(Instant.now());
        DocPage saved = docPageRepository.save(page);

        List<DocVersion> versions = docVersionRepository.findByPageIdOrderByVersionNumberDesc(pageId);
        int nextVer = versions.isEmpty() ? 1 : versions.get(0).getVersionNumber() + 1;
        
        String email = getAuthorEmail();
        docVersionRepository.save(new DocVersion(pageId, saved.getContent(), nextVer, email));

        return ResponseEntity.ok(saved);
      })
      .orElse(ResponseEntity.notFound().build());
  }

  @GetMapping("/pages/{pageId}/versions")
  public List<DocVersion> getVersions(@PathVariable String pageId) {
    return docVersionRepository.findByPageIdOrderByVersionNumberDesc(pageId);
  }

  @DeleteMapping("/pages/{pageId}")
  public ResponseEntity<Void> deletePage(@PathVariable String pageId) {
    if (docPageRepository.existsById(pageId)) {
      docPageRepository.deleteById(pageId);
      return ResponseEntity.noContent().build();
    }
    return ResponseEntity.notFound().build();
  }

  private String getAuthorEmail() {
    String email = SecurityUtils.currentEmail();
    return email != null ? email : "anonymous@devpilot.ai";
  }

  public record CreateDocPageRequest(String title, String content, String parentId, String projectId) {}
  public record UpdateDocPageRequest(String title, String content, String parentId) {}
}
