package com.devpilot.auth.filter;

import com.devpilot.auth.model.UserPrincipal;
import com.devpilot.auth.service.PermissionService;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/**
 * AOP aspect that enforces @RequiresPermission annotations on controller methods.
 * Reads the userId directly from the UserPrincipal stored in the SecurityContext,
 * eliminating the double database lookup per request.
 */
@Aspect
@Component
public class PermissionAspect {

  private static final Logger log = LoggerFactory.getLogger(PermissionAspect.class);

  private final PermissionService permissionService;

  public PermissionAspect(PermissionService permissionService) {
    this.permissionService = permissionService;
  }

  @Around("@annotation(requiresPermission)")
  public Object checkPermission(ProceedingJoinPoint joinPoint, RequiresPermission requiresPermission) throws Throwable {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || auth.getPrincipal() == null) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
    }

    if (!(auth.getPrincipal() instanceof UserPrincipal principal)) {
      log.warn("Unexpected principal type in SecurityContext: {}", auth.getPrincipal().getClass().getName());
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
    }

    String userId   = principal.getUserId();
    String resource = requiresPermission.resource();
    String action   = requiresPermission.action();

    if (!permissionService.hasPermission(userId, resource, action)) {
      log.warn("Permission denied: userId={} resource={} action={}", userId, resource, action);
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Insufficient permissions");
    }

    return joinPoint.proceed();
  }
}
