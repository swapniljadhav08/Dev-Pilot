package com.devpilot.collaboration.repository;

import com.devpilot.collaboration.model.Channel;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChannelRepository extends JpaRepository<Channel, String> {
  List<Channel> findByProjectId(String projectId);
}
