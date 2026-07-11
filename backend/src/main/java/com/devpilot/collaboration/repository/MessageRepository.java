package com.devpilot.collaboration.repository;

import com.devpilot.collaboration.model.Message;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MessageRepository extends JpaRepository<Message, String> {
  List<Message> findByChannelIdOrderByCreatedAtAsc(String channelId);
}
