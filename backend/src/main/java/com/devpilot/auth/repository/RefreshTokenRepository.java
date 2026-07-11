
package com.devpilot.auth.repository;

import com.devpilot.auth.model.RefreshToken;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, String> {
  Optional<RefreshToken> findByToken(String token);
  List<RefreshToken> findByUserId(String userId);
  void deleteByUserId(String userId);
}
