package com.devpilot.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "refresh_tokens", indexes = {
    @Index(name = "idx_rf_token", columnList = "token"),
    @Index(name = "idx_rf_user", columnList = "userId")
})
public class RefreshToken {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false, unique = true, length = 1000)
  private String token;

  @Column(nullable = false)
  private String userId;

  @Column(nullable = false)
  private Instant expiry;

  @Column(nullable = false)
  private boolean revoked = false;

  @Column(nullable = false)
  private boolean used = false;

  // Track parent token ID for token lineage (reuse detection)
  private String parentTokenId;

  public RefreshToken() {}

  public RefreshToken(String token, String userId, Instant expiry, String parentTokenId) {
    this.token = token;
    this.userId = userId;
    this.expiry = expiry;
    this.parentTokenId = parentTokenId;
  }

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }

  public String getToken() { return token; }
  public void setToken(String token) { this.token = token; }

  public String getUserId() { return userId; }
  public void setUserId(String userId) { this.userId = userId; }

  public Instant getExpiry() { return expiry; }
  public void setExpiry(Instant expiry) { this.expiry = expiry; }

  public boolean isRevoked() { return revoked; }
  public void setRevoked(boolean revoked) { this.revoked = revoked; }

  public boolean isUsed() { return used; }
  public void setUsed(boolean used) { this.used = used; }

  public String getParentTokenId() { return parentTokenId; }
  public void setParentTokenId(String parentTokenId) { this.parentTokenId = parentTokenId; }
}
