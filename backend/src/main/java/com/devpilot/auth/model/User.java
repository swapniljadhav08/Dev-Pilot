package com.devpilot.auth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "users")
public class User {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private String id;

  @Column(nullable = false, unique = true)
  private String email;

  @Column(nullable = false)
  private String passwordHash;

  @Column(nullable = false)
  private String fullName;

  private String avatarUrl;

  @Column(length = 1000)
  private String bio;

  private String timezone;

  private String theme;

  @Column(length = 2000)
  private String notificationPreferences; // JSON string

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  public User() {}

  public User(String email, String passwordHash, String fullName) {
    this.email = email;
    this.passwordHash = passwordHash;
    this.fullName = fullName;
  }

  public String getId() { return id; }
  public String getEmail() { return email; }
  public String getPasswordHash() { return passwordHash; }
  public String getFullName() { return fullName; }
  public String getAvatarUrl() { return avatarUrl; }
  public String getBio() { return bio; }
  public String getTimezone() { return timezone; }
  public String getTheme() { return theme; }
  public String getNotificationPreferences() { return notificationPreferences; }
  public Instant getCreatedAt() { return createdAt; }

  public void setEmail(String email) { this.email = email; }
  public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
  public void setFullName(String fullName) { this.fullName = fullName; }
  public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
  public void setBio(String bio) { this.bio = bio; }
  public void setTimezone(String timezone) { this.timezone = timezone; }
  public void setTheme(String theme) { this.theme = theme; }
  public void setNotificationPreferences(String notificationPreferences) { this.notificationPreferences = notificationPreferences; }
}

