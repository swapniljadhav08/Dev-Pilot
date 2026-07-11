package com.devpilot.organizations.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "organization_members")
public class OrganizationMember {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false)
  private String organizationId;

  @Column(nullable = false)
  private String userId;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private MemberRole role = MemberRole.MEMBER;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public OrganizationMember() {}

  public OrganizationMember(String organizationId, String userId, MemberRole role) {
    this.organizationId = organizationId;
    this.userId = userId;
    this.role = role;
  }

  public String getId() { return id; }
  public String getOrganizationId() { return organizationId; }
  public String getUserId() { return userId; }
  public MemberRole getRole() { return role; }
  public Instant getCreatedAt() { return createdAt; }

  public enum MemberRole {
    OWNER,
    ADMIN,
    MEMBER
  }
}
