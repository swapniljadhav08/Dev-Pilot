package com.devpilot.auth.filter;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Stateless JWT authentication filter.
 * Resolves the token from either the Authorization header or the 'accessToken' HttpOnly cookie.
 * Populates a UserPrincipal in the security context without hitting the database.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

  private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

  private final JwtService jwtService;

  public JwtAuthenticationFilter(JwtService jwtService) {
    this.jwtService = jwtService;
  }

  @Override
  protected void doFilterInternal(
    @NonNull HttpServletRequest request,
    @NonNull HttpServletResponse response,
    @NonNull FilterChain filterChain
  ) throws ServletException, IOException {

    String token = resolveToken(request);
    if (token != null) {
      try {
        DecodedJWT decoded = jwtService.verify(token);
        String userId = decoded.getClaim("userId").asString();
        String email  = decoded.getSubject();

        if (userId != null && email != null) {
          UserPrincipal principal = new UserPrincipal(userId, email);
          var authentication = new UsernamePasswordAuthenticationToken(
              principal, null, List.of());
          SecurityContextHolder.getContext().setAuthentication(authentication);
        }
      } catch (Exception e) {
        log.debug("JWT validation failed for request [{}]: {}", request.getRequestURI(), e.getMessage());
        SecurityContextHolder.clearContext();
      }
    }

    filterChain.doFilter(request, response);
  }

  /**
   * Resolves a JWT token from the Authorization header first, then falls back to
   * the 'accessToken' HttpOnly cookie.
   */
  private String resolveToken(HttpServletRequest request) {
    String header = request.getHeader("Authorization");
    if (header != null && header.startsWith("Bearer ")) {
      return header.substring(7);
    }
    if (request.getCookies() != null) {
      for (Cookie cookie : request.getCookies()) {
        if ("accessToken".equals(cookie.getName())) {
          return cookie.getValue();
        }
      }
    }
    return null;
  }
}
