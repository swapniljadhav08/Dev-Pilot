package com.devpilot.shared.dto.auth;

public record AuthResponse(String id, String email, String fullName, String accessToken, String refreshToken) {
}
