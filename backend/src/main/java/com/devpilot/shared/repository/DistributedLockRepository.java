package com.devpilot.shared.repository;

import com.devpilot.shared.model.DistributedLock;
import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface DistributedLockRepository extends JpaRepository<DistributedLock, String> {

  /**
   * Tries to acquire a lock.
   * Atomic UPSERT statement:
   * - Inserts if lock does not exist.
   * - Updates if lock exists but has expired OR is held by the same instance.
   * Returns the number of affected rows (1 if acquired, 0 otherwise).
   */
  @Modifying
  @Transactional
  @Query(value = "INSERT INTO distributed_locks (lock_key, locked_by, expires_at) " +
                 "VALUES (:lockKey, :lockedBy, :expiresAt) " +
                 "ON CONFLICT (lock_key) DO UPDATE " +
                 "SET locked_by = EXCLUDED.locked_by, " +
                 "    expires_at = EXCLUDED.expires_at " +
                 "WHERE distributed_locks.expires_at < :now OR distributed_locks.locked_by = :lockedBy",
         nativeQuery = true)
  int acquireLock(@Param("lockKey") String lockKey,
                  @Param("lockedBy") String lockedBy,
                  @Param("expiresAt") Instant expiresAt,
                  @Param("now") Instant now);

  @Modifying
  @Transactional
  @Query(value = "DELETE FROM distributed_locks WHERE lock_key = :lockKey AND locked_by = :lockedBy", nativeQuery = true)
  void releaseLock(@Param("lockKey") String lockKey, @Param("lockedBy") String lockedBy);
}
