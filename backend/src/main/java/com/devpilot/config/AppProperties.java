package com.devpilot.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Centralised application configuration bound via @ConfigurationProperties.
 * All custom configuration values live under the "app" prefix in application.yml.
 */
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {

  private Jwt jwt = new Jwt();
  private Encryption encryption = new Encryption();
  private Cors cors = new Cors();
  private Workspace workspace = new Workspace();
  private Security security = new Security();

  public Jwt getJwt() { return jwt; }
  public void setJwt(Jwt jwt) { this.jwt = jwt; }

  public Encryption getEncryption() { return encryption; }
  public void setEncryption(Encryption encryption) { this.encryption = encryption; }

  public Cors getCors() { return cors; }
  public void setCors(Cors cors) { this.cors = cors; }

  public Workspace getWorkspace() { return workspace; }
  public void setWorkspace(Workspace workspace) { this.workspace = workspace; }

  public Security getSecurity() { return security; }
  public void setSecurity(Security security) { this.security = security; }

  public static class Jwt {
    private String secret = "devpilot-secret-change-me";
    private long accessTokenExpiryMinutes = 15;
    private long refreshTokenExpiryDays = 7;

    public String getSecret() { return secret; }
    public void setSecret(String secret) { this.secret = secret; }

    public long getAccessTokenExpiryMinutes() { return accessTokenExpiryMinutes; }
    public void setAccessTokenExpiryMinutes(long accessTokenExpiryMinutes) {
      this.accessTokenExpiryMinutes = accessTokenExpiryMinutes;
    }

    public long getRefreshTokenExpiryDays() { return refreshTokenExpiryDays; }
    public void setRefreshTokenExpiryDays(long refreshTokenExpiryDays) {
      this.refreshTokenExpiryDays = refreshTokenExpiryDays;
    }
  }

  public static class Encryption {
    private String key = "devpilot-encryption-key-change-me";

    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }
  }

  public static class Cors {
    private List<String> allowedOrigins = List.of(
        "http://localhost:3000", "http://127.0.0.1:3000",
        "http://localhost:5173", "http://127.0.0.1:5173",
        "http://localhost:8081", "http://127.0.0.1:8081"
    );

    public List<String> getAllowedOrigins() { return allowedOrigins; }
    public void setAllowedOrigins(List<String> allowedOrigins) { this.allowedOrigins = allowedOrigins; }
  }

  public static class Workspace {
    /** Safe base directory for workspace file operations. Empty means server working directory. */
    private String baseDir = "";

    public String getBaseDir() { return baseDir; }
    public void setBaseDir(String baseDir) { this.baseDir = baseDir; }
  }

  public static class Security {
    /**
     * Whether to set the Secure flag on auth cookies.
     * Set to true in production (HTTPS required). Default false for local dev.
     * Controlled by APP_COOKIE_SECURE environment variable.
     */
    private boolean cookieSecure = false;

    public boolean isCookieSecure() { return cookieSecure; }
    public void setCookieSecure(boolean cookieSecure) { this.cookieSecure = cookieSecure; }
  }
}

