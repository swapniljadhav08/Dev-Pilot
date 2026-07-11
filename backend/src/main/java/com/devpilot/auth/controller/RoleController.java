package com.devpilot.auth.controller;

import com.devpilot.auth.model.Permission;
import com.devpilot.auth.model.Role;
import com.devpilot.auth.model.RolePermission;
import com.devpilot.auth.repository.PermissionRepository;
import com.devpilot.auth.repository.RolePermissionRepository;
import com.devpilot.auth.repository.RoleRepository;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/roles")
public class RoleController {

  private final RoleRepository roleRepository;
  private final PermissionRepository permissionRepository;
  private final RolePermissionRepository rolePermissionRepository;

  public RoleController(RoleRepository roleRepository, PermissionRepository permissionRepository,
      RolePermissionRepository rolePermissionRepository) {
    this.roleRepository = roleRepository;
    this.permissionRepository = permissionRepository;
    this.rolePermissionRepository = rolePermissionRepository;
  }

  @GetMapping
  public ResponseEntity<List<Role>> listRoles() {
    return ResponseEntity.ok(roleRepository.findAll());
  }

  @GetMapping("/{roleId}/permissions")
  public ResponseEntity<List<Permission>> getRolePermissions(@PathVariable String roleId) {
    List<RolePermission> rps = rolePermissionRepository.findByRoleId(roleId);
    Set<String> permissionIds = rps.stream().map(RolePermission::getPermissionId).collect(Collectors.toSet());
    List<Permission> permissions = permissionRepository.findAllById(permissionIds);
    return ResponseEntity.ok(permissions);
  }

  @PostMapping
  public ResponseEntity<Role> createRole(@RequestBody Map<String, String> payload) {
    String name = payload.getOrDefault("name", "");
    String description = payload.getOrDefault("description", "");
    if (name.isBlank()) {
      return ResponseEntity.badRequest().build();
    }
    if (roleRepository.findByName(name).isPresent()) {
      return ResponseEntity.badRequest().build();
    }
    Role role = roleRepository.save(new Role(name, description, false));
    return ResponseEntity.ok(role);
  }
}
