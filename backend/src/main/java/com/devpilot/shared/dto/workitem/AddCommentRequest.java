package com.devpilot.shared.dto.workitem;

import jakarta.validation.constraints.NotBlank;

public record AddCommentRequest(@NotBlank String content) {
}
