package com.devpilot.collaboration.service;

import com.devpilot.collaboration.model.Message;
import com.devpilot.shared.service.ClusterEventService;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * Registry for active collaboration SSE connections, with cluster propagation support.
 */
@Service
public class CollaborationRegistry {

  private final Map<String, List<SseEmitter>> emitters = new ConcurrentHashMap<>();
  private final ClusterEventService clusterEventService;

  public CollaborationRegistry(@Lazy ClusterEventService clusterEventService) {
    this.clusterEventService = clusterEventService;
  }

  public SseEmitter register(String channelId) {
    SseEmitter emitter = new SseEmitter(180000L); // 3 minutes timeout
    List<SseEmitter> list = emitters.computeIfAbsent(channelId, k -> new CopyOnWriteArrayList<>());
    list.add(emitter);

    emitter.onCompletion(() -> list.remove(emitter));
    emitter.onTimeout(() -> list.remove(emitter));
    emitter.onError((e) -> list.remove(emitter));

    try {
      emitter.send(SseEmitter.event().data("connected").name("init"));
    } catch (IOException ignored) {}

    return emitter;
  }

  /**
   * Broadcasts the message to the cluster (this node + other nodes).
   */
  public void broadcast(String channelId, Message message) {
    // 1. Send locally
    broadcastLocally(channelId, message);
    // 2. Publish to other instances in the cluster
    clusterEventService.publish("MESSAGE", channelId, message);
  }

  /**
   * Sends the message directly to emitters registered on this specific application node.
   */
  public void broadcastLocally(String channelId, Message message) {
    List<SseEmitter> list = emitters.get(channelId);
    if (list != null) {
      List<SseEmitter> deads = new CopyOnWriteArrayList<>();
      for (SseEmitter emitter : list) {
        try {
          emitter.send(SseEmitter.event().data(message).name("message"));
        } catch (IOException | IllegalStateException e) {
          deads.add(emitter);
        }
      }
      list.removeAll(deads);
    }
  }
}
