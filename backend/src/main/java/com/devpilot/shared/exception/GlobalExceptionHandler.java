package com.devpilot.shared.exception;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;

/**
 * Centralised exception handler.
 * Internal error details are logged with a UUID correlation ID; only the
 * reference ID is returned to the client to prevent information disclosure.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<Map<String, Object>> handleValidationExceptions(
      MethodArgumentNotValidException ex, WebRequest request) {
    Map<String, String> errors = new HashMap<>();
    ex.getBindingResult().getAllErrors().forEach((error) -> {
      String fieldName     = ((FieldError) error).getField();
      String errorMessage  = error.getDefaultMessage();
      errors.put(fieldName, errorMessage);
    });

    Map<String, Object> body = buildBody(HttpStatus.BAD_REQUEST, "Validation failed", request);
    body.put("details", errors);
    return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
  }

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<Map<String, Object>> handleResponseStatusException(
      ResponseStatusException ex, WebRequest request) {
    HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
    Map<String, Object> body = buildBody(status, ex.getReason(), request);
    return new ResponseEntity<>(body, status);
  }

  @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class})
  public ResponseEntity<Map<String, Object>> handleBadRequestExceptions(
      RuntimeException ex, WebRequest request) {
    // These are safe to surface — they carry application-level messages, not stack traces.
    Map<String, Object> body = buildBody(HttpStatus.BAD_REQUEST, ex.getMessage(), request);
    return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<Map<String, Object>> handleGlobalExceptions(
      Exception ex, WebRequest request) {
    String referenceId = UUID.randomUUID().toString();
    log.error("Unhandled exception [referenceId={}] on request [{}]: {}",
        referenceId, request.getDescription(false), ex.getMessage(), ex);

    // Never expose internal exception messages to clients.
    Map<String, Object> body = buildBody(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "An unexpected error occurred. Reference ID: " + referenceId,
        request);
    return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
  }

  private Map<String, Object> buildBody(HttpStatus status, String message, WebRequest request) {
    Map<String, Object> body = new HashMap<>();
    body.put("timestamp", Instant.now().toString());
    body.put("status",    status.value());
    body.put("error",     status.getReasonPhrase());
    body.put("message",   message);
    body.put("path",      request.getDescription(false).replace("uri=", ""));
    return body;
  }
}
