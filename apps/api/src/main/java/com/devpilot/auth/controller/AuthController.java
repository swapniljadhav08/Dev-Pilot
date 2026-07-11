package com.devpilot.auth.controller;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.devpilot.auth.model.User;
import com.devpilot.auth.repository.UserRepository;
import com.devpilot.auth.service.JwtService;
import com.devpilot.shared.dto.auth.AuthResponse;
import com.devpilot.shared.dto.auth.LoginRequest;
import com.devpilot.shared.dto.auth.RefreshRequest;
import com.devpilot.shared.dto.auth.RegisterRequest;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  @PostMapping("/register")
  public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
    if (userRepository.findByEmail(request.email()).isPresent()) {
      return ResponseEntity.badRequest().build();
    }

    User user = new User(request.email(), passwordEncoder.encode(request.password()), request.fullName());
    userRepository.save(user);

    return ResponseEntity.ok(buildTokenResponse(user));
  }

  @PostMapping("/login")
  public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
    return userRepository.findByEmail(request.email())
      .filter(user -> passwordEncoder.matches(request.password(), user.getPasswordHash()))
      .map(this::buildTokenResponse)
      .map(ResponseEntity::ok)
      .orElseGet(() -> ResponseEntity.status(401).build());
  }

  @PostMapping("/refresh")
  public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody RefreshRequest request) {
    try {
      DecodedJWT decoded = jwtService.verify(request.refreshToken());
      if (!"refresh".equals(decoded.getClaim("type").asString())) {
        return ResponseEntity.status(401).build();
      }

      return userRepository.findByEmail(decoded.getSubject())
        .map(this::buildTokenResponse)
        .map(ResponseEntity::ok)
        .orElseGet(() -> ResponseEntity.status(401).build());
    } catch (Exception ex) {
      return ResponseEntity.status(401).build();
    }
  }

  @GetMapping("/me")
  public ResponseEntity<Map<String, Object>> me() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || authentication.getName() == null) {
      return ResponseEntity.status(401).build();
    }

    return userRepository.findByEmail(authentication.getName())
      .map(user -> ResponseEntity.<Map<String, Object>>ok(Map.of(
        "id", user.getId(),
        "email", user.getEmail(),
        "fullName", user.getFullName()
      )))
      .orElseGet(() -> ResponseEntity.status(401).build());
  }

  private AuthResponse buildTokenResponse(User user) {
    return new AuthResponse(user.getId(), user.getEmail(), user.getFullName(), jwtService.generateAccessToken(user), jwtService.generateRefreshToken(user));
  }
}
