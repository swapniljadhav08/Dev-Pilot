package com.devpilot.collaboration.service;

import com.devpilot.collaboration.model.Channel;
import com.devpilot.collaboration.model.Message;
import com.devpilot.collaboration.repository.ChannelRepository;
import com.devpilot.collaboration.repository.MessageRepository;
import com.devpilot.shared.util.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CollaborationService {

  private final ChannelRepository channelRepository;
  private final MessageRepository messageRepository;
  private final CollaborationRegistry collaborationRegistry;

  public CollaborationService(
      ChannelRepository channelRepository,
      MessageRepository messageRepository,
      CollaborationRegistry collaborationRegistry) {
    this.channelRepository = channelRepository;
    this.messageRepository = messageRepository;
    this.collaborationRegistry = collaborationRegistry;
  }

  @Transactional
  public Channel createChannel(String name, String projectId, String description) {
    Channel channel = new Channel(name, projectId, description);
    return channelRepository.save(channel);
  }

  @Transactional
  public Message postMessage(String channelId, String content) {
    String email = SecurityUtils.currentEmail();
    Message message = new Message(channelId, email != null ? email : "anonymous@devpilot.ai", content);
    Message saved = messageRepository.save(message);
    collaborationRegistry.broadcast(channelId, saved);
    return saved;
  }
}
