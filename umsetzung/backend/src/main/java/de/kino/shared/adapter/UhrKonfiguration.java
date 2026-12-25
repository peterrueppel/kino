package de.kino.shared.adapter;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
class UhrKonfiguration {

    /** Im Profil e2e gilt stattdessen die stellbare Uhr. */
    @Bean
    @Profile("!e2e")
    Clock uhr() {
        return Clock.systemUTC();
    }
}
