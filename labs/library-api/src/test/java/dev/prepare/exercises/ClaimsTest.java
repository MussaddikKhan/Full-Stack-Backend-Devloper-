package dev.prepare.exercises;

import java.time.*;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.*;
import static org.junit.jupiter.api.Assertions.*;

class ClaimsTest {
    private final Instant now = Instant.parse("2026-01-01T12:00:00Z");

    // Synthetic claims only. A real resource server must verify the signature first.
    Jwt claims(String audience, Instant expiry) {
        return Jwt.withTokenValue("example-only").header("typ", "JWT")
                .issuer("https://issuer.example").subject("member-7")
                .audience(List.of(audience)).issuedAt(now.minusSeconds(600))
                .expiresAt(expiry).build();
    }

    @Test
    void audienceAndExpiry() {
        var time = new JwtTimestampValidator(Duration.ZERO);
        time.setClock(Clock.fixed(now, ZoneOffset.UTC));
        var check = new DelegatingOAuth2TokenValidator<Jwt>(
                time,
                new JwtIssuerValidator("https://issuer.example"),
                new JwtClaimValidator<List<String>>("aud",
                    ids -> ids != null && ids.contains("library")));
        assertFalse(check.validate(claims("library", now.plusSeconds(60))).hasErrors());
        assertTrue(check.validate(claims("payroll", now.plusSeconds(60))).hasErrors());
        assertTrue(check.validate(claims("library", now.minusSeconds(60))).hasErrors());
    }
}
