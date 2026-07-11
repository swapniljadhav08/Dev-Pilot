package com.devpilot.shared.util;

import com.devpilot.auth.model.UserPrincipal;
import java.util.Optional;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * Utility for resolving the authenticated UserPrincipal from the SecurityContext.
 * Avoids repeated database lookups that previously occurred via findByEmail().
 */
public final class SecurityUtils {

  private SecurityUtils() {}

  /**
   * Returns the UserPrincipal for the currently authenticated user, or empty if not authenticated.
   */
  public static Optional<UserPrincipal> currentPrincipal() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
      return Optional.empty();
    }
    return Optional.of(principal);
  }

  /**
   * Returns the userId of the currently authenticated user, or null if not authenticated.
   */
  public static String currentUserId() {
    return currentPrincipal().map(UserPrincipal::getUserId).orElse(null);
  }

  /**
   * Returns the email of the currently authenticated user, or null if not authenticated.
   */
  public static String currentEmail() {
    return currentPrincipal().map(UserPrincipal::getEmail).orElse(null);
  }
}
