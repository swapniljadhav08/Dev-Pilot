package com.devpilot.organizations.repository;

import com.devpilot.organizations.model.Team;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TeamRepository extends JpaRepository<Team, String> {
  List<Team> findByOrganizationId(String organizationId);
}
