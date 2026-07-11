package com.devpilot.shared.dto.workitem;

import java.time.Instant;

public record WorkItemActivityResponse(String id, String workItemId, String message, Instant createdAt) {
}
