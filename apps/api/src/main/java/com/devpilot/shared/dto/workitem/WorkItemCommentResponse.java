package com.devpilot.shared.dto.workitem;

import java.time.Instant;

public record WorkItemCommentResponse(String id, String workItemId, String authorId, String content, Instant createdAt) {
}
