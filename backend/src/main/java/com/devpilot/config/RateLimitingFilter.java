package com.devpilot.config;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class RateLimitingFilter implements Filter {

  private final Map<String, TokenBucket> buckets = new ConcurrentHashMap<>();

  private static final int MAX_TOKENS = 30;
  private static final double REFILL_RATE_PER_SECOND = 0.5; // 1 token every 2 seconds

  @Override
  public void init(FilterConfig filterConfig) throws ServletException {}

  @Override
  public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
      throws IOException, ServletException {
    HttpServletRequest httpRequest = (HttpServletRequest) request;
    HttpServletResponse httpResponse = (HttpServletResponse) response;

    String path = httpRequest.getRequestURI();
    if (path.startsWith("/api/auth") || path.startsWith("/api/ai") || path.contains("/webhooks")) {
      String ip = getClientIp(httpRequest);
      TokenBucket bucket = buckets.computeIfAbsent(ip, k -> new TokenBucket(MAX_TOKENS, REFILL_RATE_PER_SECOND));
      if (!bucket.tryConsume()) {
        httpResponse.setStatus(429);
        httpResponse.setContentType("application/json");
        httpResponse.getWriter().write("{\"error\": \"Too Many Requests\", \"message\": \"Rate limit exceeded. Please try again later.\"}");
        return;
      }
    }

    chain.doFilter(request, response);
  }

  private String getClientIp(HttpServletRequest request) {
    String xfHeader = request.getHeader("X-Forwarded-For");
    if (xfHeader == null) {
      return request.getRemoteAddr();
    }
    return xfHeader.split(",")[0].trim();
  }

  @Override
  public void destroy() {}

  private static class TokenBucket {
    private final int capacity;
    private final double refillRatePerSecond;
    
    private double tokens;
    private Instant lastRefilledAt;

    public TokenBucket(int capacity, double refillRatePerSecond) {
      this.capacity = capacity;
      this.refillRatePerSecond = refillRatePerSecond;
      this.tokens = capacity;
      this.lastRefilledAt = Instant.now();
    }

    public synchronized boolean tryConsume() {
      refill();
      if (tokens >= 1.0) {
        tokens -= 1.0;
        return true;
      }
      return false;
    }

    private void refill() {
      Instant now = Instant.now();
      long seconds = java.time.Duration.between(lastRefilledAt, now).toSeconds();
      if (seconds > 0) {
        tokens = Math.min(capacity, tokens + (seconds * refillRatePerSecond));
        lastRefilledAt = now;
      }
    }
  }
}
