
package com.devpilot.auth.controller;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.devpilot.auth.model.RefreshToken;
import com.devpilot.auth.model.User;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.repository.RefreshTokenRepository;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.auth.service.AuthService;
import com.devpilot.auth.service.JwtService;
import com.devpilot.config.AppProperties;
import com.devpilot.shared.dto.auth.AuthResponse;
import com.devpilot.shared.dto.auth.LoginRequest;
import com.devpilot.shared.dto.auth.RefreshRequest;
import com.devpilot.shared.dto.auth.RegisterRequest;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.Arrays;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private static final Logger log = LoggerFactory.getLogger(AuthController.class);

  private final UserRepository userRepository;
  private final RefreshTokenRepository refreshTokenRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;
  private final AppProperties appProperties;
  private final AuthService authService;

  public AuthController(UserRepository userRepository,
                        RefreshTokenRepository refreshTokenRepository,
                        PasswordEncoder passwordEncoder,
                        JwtService jwtService,
                        AppProperties appProperties,
                        AuthService authService) {
    this.userRepository  = userRepository;
    this.refreshTokenRepository = refreshTokenRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService      = jwtService;
    this.appProperties   = appProperties;
    this.authService = authService;
  }

  // ─── Auth Endpoints ─────────────────────────────────────────────────────────

  @PostMapping("/register")
  public ResponseEntity<AuthResponse> register(
      @Valid @RequestBody RegisterRequest request,
      HttpServletResponse response) {
    try {
      User user = authService.register(request);
      log.info("New user registered: {}", user.getEmail());
      return ResponseEntity.ok(buildTokenResponse(user, response, null));
    } catch (IllegalArgumentException ex) {
      return ResponseEntity.badRequest().build();
    }
  }

  @PostMapping("/login")
  public ResponseEntity<AuthResponse> login(
      @Valid @RequestBody LoginRequest request,
      HttpServletResponse response) {
    return userRepository.findByEmail(request.email())
      .filter(user -> passwordEncoder.matches(request.password(), user.getPasswordHash()))
      .map(user -> ResponseEntity.ok(buildTokenResponse(user, response, null)))
      .orElseGet(() -> {
        log.warn("Failed login attempt for email: {}", request.email());
        return ResponseEntity.status(401).build();
      });
  }

  @PostMapping("/refresh")
  @Transactional
  public ResponseEntity<AuthResponse> refresh(
      @Valid @RequestBody(required = false) RefreshRequest body,
      HttpServletRequest request,
      HttpServletResponse response) {
    try {
      // Prefer body token, fall back to HttpOnly cookie
      String refreshToken = (body != null && body.refreshToken() != null && !body.refreshToken().isBlank())
          ? body.refreshToken()
          : extractRefreshTokenCookie(request);

      if (refreshToken == null || refreshToken.isBlank()) {
        return ResponseEntity.status(401).build();
      }

      DecodedJWT decoded = jwtService.verify(refreshToken);
      if (!"refresh".equals(decoded.getClaim("type").asString())) {
        return ResponseEntity.status(401).build();
      }

      // RTR Check
      Optional<RefreshToken> optDbToken = refreshTokenRepository.findByToken(refreshToken);
      if (optDbToken.isEmpty()) {
        log.warn("Refresh token not found in database: {}", refreshToken);
        return ResponseEntity.status(401).build();
      }

      RefreshToken dbToken = optDbToken.get();
      if (dbToken.isRevoked() || dbToken.isUsed()) {
        log.warn("Refresh token reuse/revoked token detected for user: {}. Revoking all tokens for this user.", dbToken.getUserId());
        refreshTokenRepository.deleteByUserId(dbToken.getUserId());
        clearAuthCookies(response);
        return ResponseEntity.status(401).build();
      }

      // Mark old token as used/revoked
      dbToken.setUsed(true);
      dbToken.setRevoked(true);
      refreshTokenRepository.save(dbToken);

      return userRepository.findByEmail(decoded.getSubject())
        .map(user -> ResponseEntity.ok(buildTokenResponse(user, response, dbToken.getId())))
        .orElseGet(() -> ResponseEntity.status(401).build());
    } catch (Exception ex) {
      log.debug("Token refresh failed: {}", ex.getMessage());
      return ResponseEntity.status(401).build();
    }
  }

  @PostMapping("/logout")
  @Transactional
  public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
    String refreshToken = extractRefreshTokenCookie(request);
    if (refreshToken != null && !refreshToken.isBlank()) {
      refreshTokenRepository.findByToken(refreshToken).ifPresent(dbToken -> {
        refreshTokenRepository.delete(dbToken);
        log.info("Refresh token invalidated on logout for userId: {}", dbToken.getUserId());
      });
    }
    clearAuthCookies(response);
    return ResponseEntity.noContent().build();
  }


  // ─── Profile Endpoints ──────────────────────────────────────────────────────

  @GetMapping("/me")
  public ResponseEntity<Map<String, Object>> me() {
    return currentUser()
      .map(user -> {
        var map = new java.util.HashMap<String, Object>();
        map.put("id",        user.getId());
        map.put("email",     user.getEmail());
        map.put("fullName",  user.getFullName());
        if (user.getAvatarUrl() != null)                 map.put("avatarUrl", user.getAvatarUrl());
        if (user.getBio() != null)                       map.put("bio", user.getBio());
        if (user.getTimezone() != null)                  map.put("timezone", user.getTimezone());
        if (user.getTheme() != null)                     map.put("theme", user.getTheme());
        if (user.getNotificationPreferences() != null)   map.put("notificationPreferences", user.getNotificationPreferences());
        map.put("createdAt", user.getCreatedAt().toString());
        return ResponseEntity.<Map<String, Object>>ok(map);
      })
      .orElseGet(() -> ResponseEntity.status(401).build());
  }

  @PutMapping("/profile")
  public ResponseEntity<Map<String, Object>> updateProfile(@RequestBody Map<String, String> payload) {
    return currentUser()
      .map(user -> {
        if (payload.containsKey("fullName")) user.setFullName(payload.get("fullName"));
        if (payload.containsKey("bio"))      user.setBio(payload.get("bio"));
        if (payload.containsKey("avatarUrl")) user.setAvatarUrl(payload.get("avatarUrl"));
        if (payload.containsKey("timezone")) user.setTimezone(payload.get("timezone"));
        userRepository.save(user);
        return ResponseEntity.<Map<String, Object>>ok(Map.of("status", "updated"));
      })
      .orElseGet(() -> ResponseEntity.status(401).build());
  }

  @PutMapping("/password")
  public ResponseEntity<Map<String, Object>> updatePassword(@RequestBody Map<String, String> payload) {
    String currentPassword = payload.getOrDefault("currentPassword", "");
    String newPassword     = payload.getOrDefault("newPassword", "");
    if (currentPassword.isBlank() || newPassword.isBlank()) {
      return ResponseEntity.badRequest().body(Map.of("error", "Current and new password required"));
    }
    return currentUser()
      .filter(user -> passwordEncoder.matches(currentPassword, user.getPasswordHash()))
      .map(user -> {
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        return ResponseEntity.<Map<String, Object>>ok(Map.of("status", "password_updated"));
      })
      .orElseGet(() -> ResponseEntity.status(401).body(Map.of("error", "Invalid current password")));
  }

  @PutMapping("/preferences")
  public ResponseEntity<Map<String, Object>> updatePreferences(@RequestBody Map<String, String> payload) {
    return currentUser()
      .map(user -> {
        if (payload.containsKey("theme"))                    user.setTheme(payload.get("theme"));
        if (payload.containsKey("notificationPreferences"))  user.setNotificationPreferences(payload.get("notificationPreferences"));
        userRepository.save(user);
        return ResponseEntity.<Map<String, Object>>ok(Map.of("status", "preferences_updated"));
      })
      .orElseGet(() -> ResponseEntity.status(401).build());
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private AuthResponse buildTokenResponse(User user, HttpServletResponse response, String parentTokenId) {
    String accessToken  = jwtService.generateAccessToken(user);
    String refreshToken = jwtService.generateRefreshToken(user);

    // Save refresh token to DB
    DecodedJWT decoded = jwtService.verify(refreshToken);
    java.time.Instant expiry = decoded.getExpiresAt().toInstant();
    RefreshToken dbToken = new RefreshToken(refreshToken, user.getId(), expiry, parentTokenId);
    refreshTokenRepository.save(dbToken);

    // Set HttpOnly, Secure, SameSite=Strict cookies using ResponseCookie (no duplicates)
    setSecureCookie(response, "accessToken",  accessToken,  (int)(appProperties.getJwt().getAccessTokenExpiryMinutes() * 60));
    setSecureCookie(response, "refreshToken", refreshToken, (int)(appProperties.getJwt().getRefreshTokenExpiryDays()   * 86400));

    return new AuthResponse(user.getId(), user.getEmail(), user.getFullName(), accessToken, refreshToken);
  }

  private void setSecureCookie(HttpServletResponse response, String name, String value, int maxAgeSeconds) {
    ResponseCookie cookie = ResponseCookie.from(name, value)
        .httpOnly(true)
        .secure(appProperties.getSecurity().isCookieSecure())
        .path("/api")
        .maxAge(maxAgeSeconds)
        .sameSite("Strict")
        .build();
    response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
  }

  private void clearAuthCookies(HttpServletResponse response) {
    for (String name : new String[]{"accessToken", "refreshToken"}) {
      ResponseCookie cookie = ResponseCookie.from(name, "")
          .httpOnly(true)
          .secure(appProperties.getSecurity().isCookieSecure())
          .path("/api")
          .maxAge(0)
          .sameSite("Strict")
          .build();
      response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
  }

  private String extractRefreshTokenCookie(HttpServletRequest request) {
    if (request.getCookies() == null) return null;
    return Arrays.stream(request.getCookies())
        .filter(c -> "refreshToken".equals(c.getName()))
        .map(Cookie::getValue)
        .findFirst()
        .orElse(null);
  }

  private Optional<User> currentUser() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
      return Optional.empty();
    }
    return userRepository.findByEmail(principal.getEmail());
  }
}
