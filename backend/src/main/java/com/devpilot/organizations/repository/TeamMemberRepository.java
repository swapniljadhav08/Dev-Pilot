package com.devpilot.organizations.repository;

import com.devpilot.organizations.model.TeamMember;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TeamMemberRepository extends JpaRepository<TeamMember, String> {
  List<TeamMember> findByTeamId(String teamId);
  Optional<TeamMember> findByTeamIdAndUserId(String teamId, String userId);
}
