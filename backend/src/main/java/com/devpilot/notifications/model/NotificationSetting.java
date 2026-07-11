package com.devpilot.notifications.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "notification_settings")
public class NotificationSetting {

  @Id
  private String userId;

  @Column(nullable = false)
  private boolean emailEnabled = true;

  @Column(nullable = false)
  private boolean inAppEnabled = true;

  public NotificationSetting() {}

  public NotificationSetting(String userId, boolean emailEnabled, boolean inAppEnabled) {
    this.userId = userId;
    this.emailEnabled = emailEnabled;
    this.inAppEnabled = inAppEnabled;
  }

  public String getUserId() { return userId; }
  public boolean isEmailEnabled() { return emailEnabled; }
  public boolean isInAppEnabled() { return inAppEnabled; }

  public void setUserId(String userId) { this.userId = userId; }
  public void setEmailEnabled(boolean emailEnabled) { this.emailEnabled = emailEnabled; }
  public void setInAppEnabled(boolean inAppEnabled) { this.inAppEnabled = inAppEnabled; }
}
