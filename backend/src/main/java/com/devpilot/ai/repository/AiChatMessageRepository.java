package com.devpilot.ai.repository;

import com.devpilot.ai.model.AiChatMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AiChatMessageRepository extends JpaRepository<AiChatMessage, String> {
  List<AiChatMessage> findByUserIdOrderByCreatedAtAsc(String userId);
  void deleteByUserId(String userId);
}
