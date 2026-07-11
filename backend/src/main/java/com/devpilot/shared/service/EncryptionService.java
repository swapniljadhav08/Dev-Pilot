package com.devpilot.shared.service;

import com.devpilot.config.AppProperties;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.security.spec.KeySpec;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * AES/GCM encryption service with versioned key derivation.
 *
 * v2 (current): PBKDF2WithHmacSHA256 — 100,000 iterations, fixed salt, 256-bit key.
 * v1 (legacy):  Direct byte-copy with null-byte padding (backward compat for existing tokens).
 *
 * New values are always encrypted as v2. Decryption auto-detects the version from the prefix.
 */
@Service
public class EncryptionService {

  private static final Logger log = LoggerFactory.getLogger(EncryptionService.class);

  private static final String ALGORITHM    = "AES/GCM/NoPadding";
  private static final int GCM_IV_LENGTH   = 12;
  private static final int GCM_TAG_LENGTH  = 128;

  private static final String V2_PREFIX    = "v2:";
  // Fixed PBKDF2 parameters — salt is non-secret; purpose is to strengthen a short passphrase.
  private static final byte[] PBKDF2_SALT  = "devpilot-pbkdf2-salt-v2".getBytes(StandardCharsets.UTF_8);
  private static final int PBKDF2_ITER     = 100_000;
  private static final int KEY_LENGTH_BITS = 256;

  private final SecretKeySpec v2KeySpec;
  private final SecretKeySpec v1KeySpec;  // kept for backward-compat decryption

  public EncryptionService(AppProperties appProperties) {
    String secret = appProperties.getEncryption().getKey();
    this.v2KeySpec = deriveKeyV2(secret);
    this.v1KeySpec = deriveKeyV1(secret);
  }

  // ─── Public API ─────────────────────────────────────────────────────────────

  public String encrypt(String plainText) {
    if (plainText == null || plainText.isEmpty()) return plainText;
    try {
      byte[] iv = new byte[GCM_IV_LENGTH];
      new SecureRandom().nextBytes(iv);

      Cipher cipher = Cipher.getInstance(ALGORITHM);
      cipher.init(Cipher.ENCRYPT_MODE, v2KeySpec, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
      byte[] cipherText = cipher.doFinal(plainText.getBytes(StandardCharsets.UTF_8));

      byte[] combined = new byte[iv.length + cipherText.length];
      System.arraycopy(iv, 0, combined, 0, iv.length);
      System.arraycopy(cipherText, 0, combined, iv.length, cipherText.length);

      return V2_PREFIX + Base64.getEncoder().encodeToString(combined);
    } catch (GeneralSecurityException e) {
      log.error("Encryption failed", e);
      throw new RuntimeException("Failed to encrypt data", e);
    }
  }

  public String decrypt(String cipherText) {
    if (cipherText == null || cipherText.isEmpty()) return cipherText;
    if (cipherText.startsWith(V2_PREFIX)) {
      return doDecrypt(cipherText.substring(V2_PREFIX.length()), v2KeySpec);
    }
    // Legacy v1: no prefix
    return doDecrypt(cipherText, v1KeySpec);
  }

  // ─── Key Derivation ──────────────────────────────────────────────────────────

  /** v2: PBKDF2WithHmacSHA256 — strong key derivation. */
  private SecretKeySpec deriveKeyV2(String secret) {
    try {
      SecretKeyFactory factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
      KeySpec spec = new PBEKeySpec(secret.toCharArray(), PBKDF2_SALT, PBKDF2_ITER, KEY_LENGTH_BITS);
      byte[] keyBytes = factory.generateSecret(spec).getEncoded();
      return new SecretKeySpec(keyBytes, "AES");
    } catch (GeneralSecurityException e) {
      log.error("PBKDF2 key derivation failed", e);
      throw new RuntimeException("Failed to derive encryption key", e);
    }
  }

  /** v1: legacy null-byte padded copy — used only for decryption of existing stored values. */
  private SecretKeySpec deriveKeyV1(String secret) {
    byte[] keyBytes    = new byte[32];
    byte[] secretBytes = secret.getBytes(StandardCharsets.UTF_8);
    System.arraycopy(secretBytes, 0, keyBytes, 0, Math.min(secretBytes.length, 32));
    return new SecretKeySpec(keyBytes, "AES");
  }

  // ─── Internal ────────────────────────────────────────────────────────────────

  private String doDecrypt(String encoded, SecretKeySpec keySpec) {
    try {
      byte[] combined = Base64.getDecoder().decode(encoded);
      if (combined.length < GCM_IV_LENGTH) {
        throw new IllegalArgumentException("Invalid encrypted payload");
      }
      byte[] iv = new byte[GCM_IV_LENGTH];
      System.arraycopy(combined, 0, iv, 0, iv.length);
      byte[] actualCipherText = new byte[combined.length - iv.length];
      System.arraycopy(combined, iv.length, actualCipherText, 0, actualCipherText.length);

      Cipher cipher = Cipher.getInstance(ALGORITHM);
      cipher.init(Cipher.DECRYPT_MODE, keySpec, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
      return new String(cipher.doFinal(actualCipherText), StandardCharsets.UTF_8);
    } catch (GeneralSecurityException | IllegalArgumentException e) {
      log.error("Decryption failed", e);
      throw new RuntimeException("Failed to decrypt data", e);
    }
  }
}
