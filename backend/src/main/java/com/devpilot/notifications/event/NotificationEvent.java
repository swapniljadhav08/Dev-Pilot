package com.devpilot.notifications.event;

import org.springframework.context.ApplicationEvent;

public class NotificationEvent extends ApplicationEvent {

  private final String recipientId;
  private final String type;
  private final String title;
  private final String message;

  public NotificationEvent(Object source, String recipientId, String type, String title, String message) {
    super(source);
    this.recipientId = recipientId;
    this.type = type;
    this.title = title;
    this.message = message;
  }

  public String getRecipientId() { return recipientId; }
  public String getType() { return type; }
  public String getTitle() { return title; }
  public String getMessage() { return message; }
}
