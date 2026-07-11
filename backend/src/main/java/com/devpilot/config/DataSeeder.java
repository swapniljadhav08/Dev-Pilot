package com.devpilot.config;

import com.devpilot.auth.model.Permission;
import com.devpilot.auth.model.Role;
import com.devpilot.auth.model.RolePermission;
import com.devpilot.auth.repository.PermissionRepository;
import com.devpilot.auth.repository.RolePermissionRepository;
import com.devpilot.auth.repository.RoleRepository;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Seeds the default system roles and permissions on application startup.
 * Idempotent — skips if data already exists.
 */
@Component
public class DataSeeder implements ApplicationRunner {

  private final RoleRepository roleRepository;
  private final PermissionRepository permissionRepository;
  private final RolePermissionRepository rolePermissionRepository;

  public DataSeeder(RoleRepository roleRepository, PermissionRepository permissionRepository,
      RolePermissionRepository rolePermissionRepository) {
    this.roleRepository = roleRepository;
    this.permissionRepository = permissionRepository;
    this.rolePermissionRepository = rolePermissionRepository;
  }

  @Override
  public void run(ApplicationArguments args) {
    if (roleRepository.count() > 0) return; // Already seeded

    // Create system roles
    Role owner = roleRepository.save(new Role("OWNER", "Full access to all resources", true));
    Role admin = roleRepository.save(new Role("ADMIN", "Administrative access", true));
    Role member = roleRepository.save(new Role("MEMBER", "Standard project member", true));
    Role viewer = roleRepository.save(new Role("VIEWER", "Read-only access", true));

    // Create permissions for each resource-action combination
    String[] resources = {"PROJECT", "WORKITEM", "SPRINT", "WIKI", "REPOSITORY", "ORGANIZATION"};
    String[] actions = {"CREATE", "READ", "UPDATE", "DELETE", "MANAGE"};

    for (String resource : resources) {
      for (String action : actions) {
        Permission perm = permissionRepository.save(
            new Permission(resource, action, resource + " " + action.toLowerCase() + " permission"));

        // OWNER gets everything
        rolePermissionRepository.save(new RolePermission(owner.getId(), perm.getId()));

        // ADMIN gets everything except ORGANIZATION:MANAGE
        if (!(resource.equals("ORGANIZATION") && action.equals("MANAGE"))) {
          rolePermissionRepository.save(new RolePermission(admin.getId(), perm.getId()));
        }

        // MEMBER gets CREATE, READ, UPDATE (no DELETE, no MANAGE)
        if (List.of("CREATE", "READ", "UPDATE").contains(action)) {
          rolePermissionRepository.save(new RolePermission(member.getId(), perm.getId()));
        }

        // VIEWER gets READ only
        if ("READ".equals(action)) {
          rolePermissionRepository.save(new RolePermission(viewer.getId(), perm.getId()));
        }
      }
    }
  }
}
