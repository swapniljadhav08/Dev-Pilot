package com.devpilot.organizations.repository;

import com.devpilot.organizations.model.OrganizationMember;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationMemberRepository extends JpaRepository<OrganizationMember, String> {
  List<OrganizationMember> findByOrganizationId(String organizationId);
  Optional<OrganizationMember> findByOrganizationIdAndUserId(String organizationId, String userId);
  List<OrganizationMember> findByUserId(String userId);
}
