package com.devpilot.search.controller;

import com.devpilot.search.service.SearchService;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
public class SearchController {

  private final SearchService searchService;

  public SearchController(SearchService searchService) {
    this.searchService = searchService;
  }

  @GetMapping
  public ResponseEntity<Map<String, Object>> search(
      @RequestParam String q,
      @RequestParam(defaultValue = "all") String category) {
    if (q == null || q.isBlank()) {
      return ResponseEntity.badRequest().body(Map.of("error", "Query parameter 'q' is required"));
    }
    return ResponseEntity.ok(searchService.search(q.trim(), category));
  }
}
