package com.devpilot.shared.dto.ai;

import java.util.List;

public record AiResponse(String answer, List<String> sources, String context) {
}
