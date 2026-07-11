package com.devpilot.shared.dto.docs;

import java.util.List;

public record DocumentationResponse(
  String readme,
  String apiDoc,
  String architecture,
  String classDoc,
  String methodDoc,
  String decision,
  List<String> searchHits
) {
}
