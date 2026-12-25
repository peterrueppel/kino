package de.kino.shared.adapter.anmeldung;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URI;
import java.time.Clock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.RequestCacheConfigurer;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import tools.jackson.databind.json.JsonMapper;

/**
 * Anmeldung mit Sitzung und festen Benutzern (ADR 0002). Ein Anmeldedienst ersetzt später nur diese Klasse,
 * {@link FesteBenutzer} und {@link Anmeldesperre}. Wer was darf, prüft {@link Zugangspruefung}.
 */
@Configuration
@EnableConfigurationProperties(FesteBenutzer.class)
class AnmeldungKonfiguration {

    private static final Logger LOG = LoggerFactory.getLogger(AnmeldungKonfiguration.class);

    private final JsonMapper json;

    AnmeldungKonfiguration(JsonMapper json) {
        this.json = json;
    }

    @Bean
    UserDetailsService benutzer(FesteBenutzer feste) {
        if (feste.benutzer().isEmpty()) {
            LOG.warn("Unter kino.anmeldung.benutzer steht niemand, das Personal kann sich nicht anmelden");
        }
        return new InMemoryUserDetailsManager(feste.benutzer().stream()
                .map(b -> User.withUsername(b.name()).password(b.passwort())
                        .authorities(b.rollen().stream().map(Rolle::berechtigung).toArray(String[]::new)).build())
                .toList());
    }

    @Bean
    SecurityFilterChain sicherheit(HttpSecurity http, UserDetailsService benutzer, Clock uhr) throws Exception {
        return http
                .authenticationProvider(new Anmeldesperre(new DaoAuthenticationProvider(benutzer), uhr))
                // Den Zugang prüft die Zugangspruefung am Controller, dort ist ohne Angabe alles gesperrt.
                .authorizeHttpRequests(anfragen -> anfragen.anyRequest().permitAll())
                // Die Zugänge unter /test gibt es nur im Profil e2e.
                .csrf(csrf -> csrf.spa().ignoringRequestMatchers("/test/**"))
                .requestCache(RequestCacheConfigurer::disable)
                .formLogin(form -> form.loginProcessingUrl("/api/anmeldung")
                        .usernameParameter("benutzername").passwordParameter("passwort")
                        .successHandler((anfrage, antwort, wer) -> antwort.setStatus(HttpStatus.NO_CONTENT.value()))
                        .failureHandler((anfrage, antwort, fehler) -> anmeldungGescheitert(antwort, fehler)))
                .logout(abmelden -> abmelden.logoutUrl("/api/abmeldung")
                        .logoutSuccessHandler((anfrage, antwort, wer) ->
                                antwort.setStatus(HttpStatus.NO_CONTENT.value())))
                .exceptionHandling(fehler -> fehler
                        .authenticationEntryPoint((anfrage, antwort, ursache) ->
                                antworte(antwort, HttpStatus.UNAUTHORIZED, "anmeldung-erforderlich"))
                        .accessDeniedHandler((anfrage, antwort, ursache) ->
                                antworte(antwort, HttpStatus.FORBIDDEN, "nicht-erlaubt")))
                .build();
    }

    private void anmeldungGescheitert(HttpServletResponse antwort, AuthenticationException fehler) throws IOException {
        switch (fehler) {
            case LockedException e -> antworte(antwort, HttpStatus.TOO_MANY_REQUESTS, "zu-viele-fehlversuche");
            case BadCredentialsException e -> antworte(antwort, HttpStatus.UNAUTHORIZED, "falsche-angaben");
            default -> {
                LOG.error("Die Anmeldung ist gescheitert", fehler);
                antworte(antwort, HttpStatus.INTERNAL_SERVER_ERROR, "stoerung");
            }
        }
    }

    private void antworte(HttpServletResponse antwort, HttpStatus status, String code) throws IOException {
        ProblemDetail problem = ProblemDetail.forStatus(status);
        problem.setType(URI.create("urn:problem:anmeldung:" + code));
        antwort.setStatus(status.value());
        antwort.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        json.writeValue(antwort.getOutputStream(), problem);
    }
}
