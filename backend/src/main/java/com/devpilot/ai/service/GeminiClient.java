package com.devpilot.ai.service;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@SuppressWarnings({"unchecked", "null", "rawtypes"})
public class GeminiClient {

  private final RestTemplate restTemplate;
  private final String apiKey;
  private final String apiUrl;

  public GeminiClient(
    @Value("${app.gemini.key:}") String apiKey,
    @Value("${app.gemini.model:gemini-1.5-flash}") String model
  ) {
    this.restTemplate = new RestTemplate();
    String keyFromEnv = System.getenv("GEMINI_API_KEY");
    this.apiKey = (apiKey == null || apiKey.isBlank()) ? (keyFromEnv != null ? keyFromEnv : "") : apiKey;
    this.apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=";
  }

  public String generateContent(String systemInstruction, String prompt) {
    if (apiKey == null || apiKey.isBlank()) {
      return "Gemini API key is not configured. Please set the GEMINI_API_KEY environment variable. Prompt context was:\n\n" + prompt;
    }

    String url = apiUrl + apiKey;

    HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);

    Map<String, Object> textPart = Map.of("text", prompt);
    Map<String, Object> contentMap = Map.of("parts", List.of(textPart));
    
    Map<String, Object> requestBody;
    if (systemInstruction != null && !systemInstruction.isBlank()) {
      Map<String, Object> systemPart = Map.of("text", systemInstruction);
      Map<String, Object> systemContent = Map.of("parts", List.of(systemPart));
      requestBody = Map.of(
        "contents", List.of(contentMap),
        "systemInstruction", systemContent
      );
    } else {
      requestBody = Map.of("contents", List.of(contentMap));
    }

    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

    try {
      ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
      Map<String, Object> body = response.getBody();
      if (body != null && body.containsKey("candidates")) {
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) body.get("candidates");
        if (!candidates.isEmpty()) {
          Map<String, Object> candidate = candidates.get(0);
          Map<String, Object> content = (Map<String, Object>) candidate.get("content");
          if (content != null && content.containsKey("parts")) {
            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
            if (!parts.isEmpty()) {
              return (String) parts.get(0).get("text");
            }
          }
        }
      }
      return "No response received from Gemini.";
    } catch (Exception e) {
      return "Gemini generation failed: " + e.getMessage();
    }
  }
}
