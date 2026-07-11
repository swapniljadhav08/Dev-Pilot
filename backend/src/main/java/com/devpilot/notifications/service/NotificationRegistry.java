package com.devpilot.notifications.service;

import com.devpilot.notifications.model.Notification;
import com.devpilot.shared.service.ClusterEventService;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Service
public class NotificationRegistry {

  private final Map<String, List<SseEmitter>> userEmitters = new ConcurrentHashMap<>();
  private final ClusterEventService clusterEventService;

  public NotificationRegistry(@Lazy ClusterEventService clusterEventService) {
    this.clusterEventService = clusterEventService;
  }

  public SseEmitter register(String userId) {
    SseEmitter emitter = new SseEmitter(180000L);
    List<SseEmitter> list = userEmitters.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>());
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
   * Broadcasts the notification to the cluster (this node + other nodes).
   */
  public void broadcast(String userId, Notification notification) {
    // 1. Send locally
    broadcastLocally(userId, notification);
    // 2. Publish to other instances in the cluster
    clusterEventService.publish("NOTIFICATION", userId, notification);
  }

  /**
   * Sends the notification directly to emitters registered on this specific application node.
   */
  public void broadcastLocally(String userId, Notification notification) {
    List<SseEmitter> list = userEmitters.get(userId);
    if (list != null) {
      List<SseEmitter> deads = new CopyOnWriteArrayList<>();
      for (SseEmitter emitter : list) {
        try {
          emitter.send(SseEmitter.event().data(notification).name("notification"));
        } catch (IOException | IllegalStateException e) {
          deads.add(emitter);
        }
      }
      list.removeAll(deads);
    }
  }
}
