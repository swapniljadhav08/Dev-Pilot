package com.devpilot.shared.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "distributed_locks")
public class DistributedLock {

  @Id
  @Column(name = "lock_key", length = 255)
  private String lockKey;

  @Column(name = "locked_by", nullable = false, length = 255)
  private String lockedBy;

  @Column(name = "expires_at", nullable = false)
  private Instant expiresAt;

  public DistributedLock() {}

  public DistributedLock(String lockKey, String lockedBy, Instant expiresAt) {
    this.lockKey = lockKey;
    this.lockedBy = lockedBy;
    this.expiresAt = expiresAt;
  }

  public String getLockKey() { return lockKey; }
  public void setLockKey(String lockKey) { this.lockKey = lockKey; }

  public String getLockedBy() { return lockedBy; }
  public void setLockedBy(String lockedBy) { this.lockedBy = lockedBy; }

  public Instant getExpiresAt() { return expiresAt; }
  public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
}
