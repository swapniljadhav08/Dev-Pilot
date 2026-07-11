package com.devpilot.ai.service;

import org.springframework.stereotype.Service;

@Service
public class PromptRouterService {

  public String getSystemInstruction(String type) {
    String base = "You are DevPilot AI, a Senior Software Architect and expert codebase assistant. ";
    
    if (type == null) {
      return base + "Provide precise and clean architectural answers.";
    }

    return switch (type.toLowerCase()) {
      case "explain" -> base + "Explain the provided codebase logic, dependencies, flow, and interfaces. Highlight potential security traps or performance issues.";
      case "review" -> base + "Perform a rigorous code review. Point out style, security vulnerabilities (OWASP), leaks, and suggest optimizations.";
      case "bugfix" -> base + "Analyze the provided code and identify the bug. Propose a drop-in replacement fix and explain the root cause.";
      case "uml" -> base + "Generate a clear, syntax-compliant Mermaid.js class or sequence diagram representing the architecture described.";
      case "regex" -> base + "Generate a safe, regex-DOS-resistant regular expression matching the description, along with detailed explanations and test cases.";
      case "sql" -> base + "Generate standard PostgreSQL-compliant SQL queries based on the description, highlighting proper index usage and join paths.";
      case "api" -> base + "Generate fully compliant REST or GraphQL endpoints in Spring Boot (Java) or Express (TypeScript), utilizing standard industry DTO design.";
      case "docs" -> base + "Generate comprehensive, structured Markdown documentation for the provided codebase, covering entry points, config keys, and design patterns.";
      default -> base + "Help the developer with their programming query by providing code examples and architectural analysis.";
    };
  }
}
