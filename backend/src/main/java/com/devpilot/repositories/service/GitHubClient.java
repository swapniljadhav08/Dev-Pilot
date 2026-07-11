package com.devpilot.repositories.service;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@SuppressWarnings({"unchecked", "rawtypes", "null"})
public class GitHubClient {

  private final RestTemplate restTemplate;

  public GitHubClient() {
    this.restTemplate = new RestTemplate();
  }

  public Map<String, Object> fetchRepoDetails(String owner, String name, String decryptedToken) {
    String url = "https://api.github.com/repos/" + owner + "/" + name;
    return getWithToken(url, decryptedToken);
  }

  public List<Map<String, Object>> fetchCommits(String owner, String name, String decryptedToken) {
    String url = "https://api.github.com/repos/" + owner + "/" + name + "/commits?per_page=1";
    try {
      ResponseEntity<List> response = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(createHeaders(decryptedToken)), List.class);
      return response.getBody();
    } catch (Exception e) {
      return List.of();
    }
  }

  public List<Map<String, Object>> fetchPullRequests(String owner, String name, String decryptedToken) {
    String url = "https://api.github.com/repos/" + owner + "/" + name + "/pulls?state=open";
    try {
      ResponseEntity<List> response = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(createHeaders(decryptedToken)), List.class);
      return response.getBody();
    } catch (Exception e) {
      return List.of();
    }
  }

  public List<Map<String, Object>> fetchReleases(String owner, String name, String decryptedToken) {
    String url = "https://api.github.com/repos/" + owner + "/" + name + "/releases";
    try {
      ResponseEntity<List> response = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(createHeaders(decryptedToken)), List.class);
      return response.getBody();
    } catch (Exception e) {
      return List.of();
    }
  }

  public List<Map<String, Object>> fetchContributors(String owner, String name, String decryptedToken) {
    String url = "https://api.github.com/repos/" + owner + "/" + name + "/contributors";
    try {
      ResponseEntity<List> response = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(createHeaders(decryptedToken)), List.class);
      return response.getBody();
    } catch (Exception e) {
      return List.of();
    }
  }

  private Map<String, Object> getWithToken(String url, String token) {
    try {
      ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.GET, new HttpEntity<>(createHeaders(token)), Map.class);
      return response.getBody();
    } catch (Exception e) {
      return Map.of();
    }
  }

  private HttpHeaders createHeaders(String token) {
    HttpHeaders headers = new HttpHeaders();
    headers.set("User-Agent", "DevPilot-App");
    headers.set("Accept", "application/vnd.github+json");
    if (token != null && !token.isBlank()) {
      headers.set("Authorization", "Bearer " + token);
    }
    return headers;
  }
}
