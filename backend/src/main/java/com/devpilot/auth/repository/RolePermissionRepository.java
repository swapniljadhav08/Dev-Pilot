package com.devpilot.auth.repository;

import com.devpilot.auth.model.RolePermission;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RolePermissionRepository extends JpaRepository<RolePermission, String> {
  List<RolePermission> findByRoleId(String roleId);
  void deleteByRoleIdAndPermissionId(String roleId, String permissionId);
}
