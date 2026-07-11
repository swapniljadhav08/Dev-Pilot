package com.devpilot.auth.repository;

import com.devpilot.auth.model.Permission;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PermissionRepository extends JpaRepository<Permission, String> {
  Optional<Permission> findByResourceAndAction(String resource, String action);
}
