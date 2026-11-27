package com.notesapp.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    @Test
    void generatesAndValidatesToken() {
        JwtService jwtService = new JwtService(
                "test-secret-key-that-is-long-enough-for-hmac-sha256-signing",
                3600000L
        );

        String token = jwtService.generateToken("user-123", "student@example.com");

        assertNotNull(token);
        assertTrue(jwtService.isTokenValid(token));
        assertEquals("user-123", jwtService.extractUserId(token));
        assertFalse(jwtService.isTokenValid(token + "tampered"));
    }
}
