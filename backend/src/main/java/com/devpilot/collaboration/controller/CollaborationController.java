package com.devpilot.collaboration.controller;

import com.devpilot.collaboration.model.Channel;
import com.devpilot.collaboration.model.Message;
import com.devpilot.collaboration.repository.ChannelRepository;
import com.devpilot.collaboration.repository.MessageRepository;
import com.devpilot.collaboration.service.CollaborationRegistry;
import com.devpilot.collaboration.service.CollaborationService;
import com.devpilot.shared.util.SecurityUtils;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/collaboration")
@SuppressWarnings("null")
public class CollaborationController {

  private final ChannelRepository channelRepository;
  private final MessageRepository messageRepository;
  private final CollaborationRegistry collaborationRegistry;
  private final CollaborationService collaborationService;

  public CollaborationController(
      ChannelRepository channelRepository,
      MessageRepository messageRepository,
      CollaborationRegistry collaborationRegistry,
      CollaborationService collaborationService) {
    this.channelRepository = channelRepository;
    this.messageRepository = messageRepository;
    this.collaborationRegistry = collaborationRegistry;
    this.collaborationService = collaborationService;
  }

  @GetMapping("/channels/projects/{projectId}")
  public List<Channel> listChannels(@PathVariable String projectId) {
    return channelRepository.findByProjectId(projectId);
  }

  @PostMapping("/channels")
  public ResponseEntity<Channel> createChannel(@RequestBody CreateChannelRequest request) {
    Channel channel = collaborationService.createChannel(request.name(), request.projectId(), request.description());
    return ResponseEntity.ok(channel);
  }

  @GetMapping("/channels/{channelId}/messages")
  public List<Message> listMessages(@PathVariable String channelId) {
    return messageRepository.findByChannelIdOrderByCreatedAtAsc(channelId);
  }

  @PostMapping("/channels/{channelId}/messages")
  public ResponseEntity<Message> postMessage(@PathVariable String channelId, @RequestBody PostMessageRequest request) {
    Message saved = collaborationService.postMessage(channelId, request.content());
    return ResponseEntity.ok(saved);
  }

  @GetMapping(value = "/channels/{channelId}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  public SseEmitter streamMessages(@PathVariable String channelId) {
    return collaborationRegistry.register(channelId);
  }

  private String getSenderEmail() {
    String email = SecurityUtils.currentEmail();
    return email != null ? email : "anonymous@devpilot.ai";
  }

  public record CreateChannelRequest(String name, String projectId, String description) {}
  public record PostMessageRequest(String content) {}
}
