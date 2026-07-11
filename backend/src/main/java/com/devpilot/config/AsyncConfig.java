package com.devpilot.config;

import java.util.concurrent.Executor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

/**
 * Async and threading configuration.
 * With spring.threads.virtual.enabled=true, Spring Boot 3.2+ automatically wraps the
 * executor to use Java 21 virtual threads. This bean provides a named, Spring-managed
 * executor for explicit use (e.g., AI SSE streaming) and replaces all unmanaged Thread.start() calls.
 */
@Configuration
@EnableAsync
public class AsyncConfig {

  @Bean(name = "applicationTaskExecutor")
  public Executor applicationTaskExecutor() {
    ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
    executor.setCorePoolSize(10);
    executor.setMaxPoolSize(50);
    executor.setQueueCapacity(100);
    executor.setThreadNamePrefix("devpilot-async-");
    executor.setWaitForTasksToCompleteOnShutdown(true);
    executor.setAwaitTerminationSeconds(30);
    executor.initialize();
    return executor;
  }
}
