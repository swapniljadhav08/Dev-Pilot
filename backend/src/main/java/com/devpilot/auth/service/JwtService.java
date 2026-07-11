package com.devpilot.auth.service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;
import com.devpilot.auth.model.User;
import com.devpilot.config.AppProperties;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

  private final Algorithm algorithm;
  private final JWTVerifier verifier;
  private final AppProperties appProperties;

  public JwtService(AppProperties appProperties) {
    this.appProperties = appProperties;
    String secret = appProperties.getJwt().getSecret();
    this.algorithm = Algorithm.HMAC256(secret);
    this.verifier = JWT.require(this.algorithm).build();
  }

  public String generateAccessToken(User user) {
    Instant now = Instant.now();
    long expiryMinutes = appProperties.getJwt().getAccessTokenExpiryMinutes();
    return JWT.create()
      .withSubject(user.getEmail())
      .withClaim("userId", user.getId())
      .withIssuedAt(Date.from(now))
      .withExpiresAt(Date.from(now.plus(expiryMinutes, ChronoUnit.MINUTES)))
      .sign(algorithm);
  }

  public String generateRefreshToken(User user) {
    Instant now = Instant.now();
    long expiryDays = appProperties.getJwt().getRefreshTokenExpiryDays();
    return JWT.create()
      .withSubject(user.getEmail())
      .withClaim("type", "refresh")
      .withIssuedAt(Date.from(now))
      .withExpiresAt(Date.from(now.plus(expiryDays, ChronoUnit.DAYS)))
      .sign(algorithm);
  }

  public DecodedJWT verify(String token) {
    return verifier.verify(token);
  }
}
