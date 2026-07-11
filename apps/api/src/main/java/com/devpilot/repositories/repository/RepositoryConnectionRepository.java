package com.devpilot.repositories.repository;

import com.devpilot.repositories.model.RepositoryConnection;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RepositoryConnectionRepository extends JpaRepository<RepositoryConnection, String> {
  Optional<RepositoryConnection> findByOwnerIdAndProvider(String ownerId, String provider);
}
