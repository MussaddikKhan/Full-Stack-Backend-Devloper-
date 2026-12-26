package dev.prepare.exercises;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringJUnitWebConfig(SecurityTest.Config.class)
class SecurityTest {
    @Configuration
    @EnableWebMvc
    @EnableWebSecurity
    @EnableMethodSecurity
    static class Config implements WebMvcConfigurer {
        @Bean SecurityFilterChain routes(HttpSecurity http) throws Exception {
            return http.cors(cors -> {})
                    .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(UNAUTHORIZED)))
                    .authorizeHttpRequests(a -> a
                            .requestMatchers("/catalog").permitAll()
                            .requestMatchers("/staff").hasRole("STAFF")
                            .requestMatchers("/mine/*", "/renew").authenticated()
                            .anyRequest().denyAll())
                    .build();
        }

        @Override public void addCorsMappings(CorsRegistry registry) {
            registry.addMapping("/renew").allowedOrigins("https://library.example")
                    .allowedMethods("POST");
        }

        @Bean Shelf shelf() { return new Shelf(); }
        @Bean Routes controller(Shelf shelf) { return new Routes(shelf); }
    }

    static class Shelf {
        @PreAuthorize("#owner == authentication.name")
        public String privateBooks(String owner) { return "Reading list"; }
    }

    @RestController
    static class Routes {
        private final Shelf shelf;
        Routes(Shelf shelf) { this.shelf = shelf; }
        @GetMapping("/catalog") String catalog() { return "Catalog"; }
        @GetMapping("/staff") String staff() { return "Staff"; }
        @GetMapping("/mine/{owner}") String mine(@PathVariable("owner") String owner) {
            return shelf.privateBooks(owner);
        }
        @PostMapping("/renew") String renew(Authentication who) { return who.getName(); }
    }

    private MockMvc api;

    @BeforeEach
    void setup(WebApplicationContext context) {
        api = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @Test
    void accessMatrix() throws Exception {
        api.perform(get("/catalog")).andExpect(status().isOk());
        api.perform(get("/staff")).andExpect(status().isUnauthorized());
        api.perform(get("/staff").with(user("meera"))).andExpect(status().isForbidden());
        api.perform(get("/staff").with(user("dev").roles("STAFF"))).andExpect(status().isOk());
    }

    @Test
    void ownership() throws Exception {
        api.perform(get("/mine/meera").with(user("meera")))
                .andExpect(status().isOk()).andExpect(content().string("Reading list"));
        api.perform(get("/mine/dev").with(user("meera")))
                .andExpect(status().isForbidden()).andExpect(content().string(""));
    }

    @Test
    void browserWrite() throws Exception {
        api.perform(post("/renew").with(user("meera"))).andExpect(status().isForbidden());
        api.perform(post("/renew").with(user("meera")).with(csrf()))
                .andExpect(status().isOk()).andExpect(content().string("meera"));
    }

    @Test
    void preflight() throws Exception {
        api.perform(options("/renew").header("Origin", "https://library.example")
               .header("Access-Control-Request-Method", "POST"))
           .andExpect(status().isOk())
           .andExpect(header().string("Access-Control-Allow-Origin", "https://library.example"));
        api.perform(options("/renew").header("Origin", "https://other.example")
               .header("Access-Control-Request-Method", "POST"))
           .andExpect(status().isForbidden())
           .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    void passwordCheck() {
        var encoder = new BCryptPasswordEncoder();
        String stored = encoder.encode("sample-only");
        assertNotEquals(stored, encoder.encode("sample-only"));
        assertTrue(encoder.matches("sample-only", stored));
        assertFalse(encoder.matches("different", stored));
    }
}
