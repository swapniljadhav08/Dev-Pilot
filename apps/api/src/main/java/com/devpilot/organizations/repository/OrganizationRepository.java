package com.devpilot.organizations.repository;

import com.devpilot.organizations.model.Organization;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationRepository extends JpaRepository<Organization, String> {
}
