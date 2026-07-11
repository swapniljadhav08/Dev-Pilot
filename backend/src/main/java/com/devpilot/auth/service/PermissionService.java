package com.devpilot.auth.service;

import com.devpilot.auth.model.Permission;
import com.devpilot.auth.model.ProjectRole;
import com.devpilot.auth.model.RolePermission;
import com.devpilot.auth.repository.PermissionRepository;
import com.devpilot.auth.repository.ProjectRoleRepository;
import com.devpilot.auth.repository.RolePermissionRepository;
import com.devpilot.auth.repository.RoleRepository;
import com.devpilot.organizations.model.OrganizationMember;
import com.devpilot.organizations.repository.OrganizationMemberRepository;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Dynamic permission evaluation service.
 * Permissions are cached utilizing Caffeine Cache to optimize performance and prevent N+1 database queries.
 */
@Service
public class PermissionService {

  private static final Logger log = LoggerFactory.getLogger(PermissionService.class);

  private final RoleRepository roleRepository;
  private final PermissionRepository permissionRepository;
  private final RolePermissionRepository rolePermissionRepository;
  private final ProjectRoleRepository projectRoleRepository;
  private final OrganizationMemberRepository orgMemberRepository;

  // Manually managed Caffeine caches with eviction listeners
  private final Cache<String, Boolean> checkCache;
  private final Cache<String, Set<String>> userPermsCache;

  public PermissionService(
      RoleRepository roleRepository,
      PermissionRepository permissionRepository,
      RolePermissionRepository rolePermissionRepository,
      ProjectRoleRepository projectRoleRepository,
      OrganizationMemberRepository orgMemberRepository) {
    this.roleRepository = roleRepository;
    this.permissionRepository = permissionRepository;
    this.rolePermissionRepository = rolePermissionRepository;
    this.projectRoleRepository = projectRoleRepository;
    this.orgMemberRepository = orgMemberRepository;

    // Cache to check if a user has a specific permission
    this.checkCache = Caffeine.newBuilder()
        .expireAfterWrite(10, TimeUnit.MINUTES)
        .maximumSize(10000)
        .removalListener((key, value, cause) -> log.debug("Evicted permission check: key={}, cause={}", key, cause))
        .build();

    // Cache of all resolved permissions for a user
    this.userPermsCache = Caffeine.newBuilder()
        .expireAfterWrite(10, TimeUnit.MINUTES)
        .maximumSize(10000)
        .removalListener((key, value, cause) -> log.debug("Evicted user permission set: key={}, cause={}", key, cause))
        .build();
  }

  /**
   * Check if a user has a specific permission, optionally scoped to a project.
   */
  public boolean hasPermission(String userId, String resource, String action, String projectId) {
    if (userId == null || resource == null || action == null) return false;

    String cacheKey = userId + ":" + resource + ":" + action + ":" + (projectId != null ? projectId : "none");

    return checkCache.get(cacheKey, key -> evaluatePermission(userId, resource, action, projectId));
  }

  private boolean evaluatePermission(String userId, String resource, String action, String projectId) {
    log.trace("Cache miss: Evaluating permission for userId={}, resource={}, action={}, projectId={}",
        userId, resource, action, projectId);

    // 1. Check project-level role first
    if (projectId != null) {
      var projectRole = projectRoleRepository.findByUserIdAndProjectId(userId, projectId);
      if (projectRole.isPresent()) {
        Set<String> perms = getPermissionsForRole(projectRole.get().getRoleId());
        String key = resource + ":" + action;
        if (perms.contains(key) || perms.contains(resource + ":MANAGE")) {
          return true;
        }
      }
    }

    // 2. Fallback: check organization-level enum role (backward compatibility)
    List<OrganizationMember> memberships = orgMemberRepository.findByUserId(userId);
    for (OrganizationMember membership : memberships) {
      if (membership.getRole() == OrganizationMember.MemberRole.OWNER) {
        return true; // Owners have all permissions
      }
      if (membership.getRole() == OrganizationMember.MemberRole.ADMIN) {
        // Admins can do everything except MANAGE on ORGANIZATION
        if (!"ORGANIZATION".equals(resource) || !"MANAGE".equals(action)) {
          return true;
        }
      }
      // MEMBER role: check the database role mapping
      var dbRole = roleRepository.findByName(membership.getRole().name());
      if (dbRole.isPresent()) {
        Set<String> perms = getPermissionsForRole(dbRole.get().getId());
        String key = resource + ":" + action;
        if (perms.contains(key) || perms.contains(resource + ":MANAGE")) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Overload without project scope.
   */
  public boolean hasPermission(String userId, String resource, String action) {
    return hasPermission(userId, resource, action, null);
  }

  /**
   * Get all resolved permissions for a user, optionally scoped to a project.
   */
  public Set<String> getUserPermissions(String userId, String projectId) {
    if (userId == null) return Collections.emptySet();

    String cacheKey = userId + ":" + (projectId != null ? projectId : "none");

    return userPermsCache.get(cacheKey, key -> evaluateUserPermissions(userId, projectId));
  }

  private Set<String> evaluateUserPermissions(String userId, String projectId) {
    log.trace("Cache miss: Evaluating user permissions set for userId={}, projectId={}", userId, projectId);
    Set<String> result = new java.util.HashSet<>();

    // Project-level permissions
    if (projectId != null) {
      projectRoleRepository.findByUserIdAndProjectId(userId, projectId)
          .ifPresent(pr -> result.addAll(getPermissionsForRole(pr.getRoleId())));
    }

    // Organization-level fallback
    List<OrganizationMember> memberships = orgMemberRepository.findByUserId(userId);
    for (OrganizationMember membership : memberships) {
      if (membership.getRole() == OrganizationMember.MemberRole.OWNER) {
        // Owner has all permissions
        permissionRepository.findAll().forEach(p -> result.add(p.getResource() + ":" + p.getAction()));
        return result;
      }
      roleRepository.findByName(membership.getRole().name())
          .ifPresent(r -> result.addAll(getPermissionsForRole(r.getId())));
    }

    return result;
  }

  private Set<String> getPermissionsForRole(String roleId) {
    List<RolePermission> rps = rolePermissionRepository.findByRoleId(roleId);
    if (rps.isEmpty()) return Collections.emptySet();

    Set<String> permissionIds = rps.stream()
        .map(RolePermission::getPermissionId)
        .collect(Collectors.toSet());

    return permissionRepository.findAllById(permissionIds).stream()
        .map(p -> p.getResource() + ":" + p.getAction())
        .collect(Collectors.toSet());
  }

  // ─── Cache Eviction Helpers ──────────────────────────────────────────────────

  /**
   * Evicts permission cache for a single user when their role/membership changes.
   */
  public void evictUser(String userId) {
    if (userId == null) return;
    checkCache.asMap().keySet().removeIf(key -> key.startsWith(userId + ":"));
    userPermsCache.asMap().keySet().removeIf(key -> key.startsWith(userId + ":"));
    log.info("Evicted cached permissions for userId: {}", userId);
  }

  /**
   * Clears the entire cache. Useful when roles or role-permissions are updated globally.
   */
  public void clearCache() {
    checkCache.invalidateAll();
    userPermsCache.invalidateAll();
    log.info("Cleared all cached permissions");
  }
}
