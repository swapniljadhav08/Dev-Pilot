package com.devpilot.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "role_permissions", uniqueConstraints = @UniqueConstraint(columnNames = {"roleId", "permissionId"}))
public class RolePermission {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String roleId;

  @Column(nullable = false)
  private String permissionId;

  public RolePermission() {}

  public RolePermission(String roleId, String permissionId) {
    this.roleId = roleId;
    this.permissionId = permissionId;
  }

  public String getId() { return id; }
  public String getRoleId() { return roleId; }
  public String getPermissionId() { return permissionId; }

  public void setRoleId(String roleId) { this.roleId = roleId; }
  public void setPermissionId(String permissionId) { this.permissionId = permissionId; }
}
