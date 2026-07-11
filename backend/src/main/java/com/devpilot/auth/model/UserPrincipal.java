package com.devpilot.auth.model;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Collection;
import java.util.List;

/**
 * Stateless security principal populated from JWT claims.
 * Avoids loading the User entity from the database on every request.
 */
public class UserPrincipal implements UserDetails {

  private final String userId;
  private final String email;

  public UserPrincipal(String userId, String email) {
    this.userId = userId;
    this.email = email;
  }

  public String getUserId() { return userId; }

  /** Returns the email address, which serves as the username/subject in JWT. */
  @Override
  public String getUsername() { return email; }

  public String getEmail() { return email; }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() { return List.of(); }

  @Override
  public String getPassword() { return null; }

  @Override
  public boolean isAccountNonExpired()    { return true; }

  @Override
  public boolean isAccountNonLocked()     { return true; }

  @Override
  public boolean isCredentialsNonExpired(){ return true; }

  @Override
  public boolean isEnabled()              { return true; }
}
