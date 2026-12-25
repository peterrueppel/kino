package de.kino.shared.adapter.event;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

@Timeout(10)
class EreigniszustellungTest {

    private AnnotationConfigApplicationContext context;
    private Ereigniszustellung zustellung;
    private Empfaenger empfaenger;
    private TransactionTemplate transaktion;

    @BeforeEach
    void starte() {
        context = new AnnotationConfigApplicationContext(Konfiguration.class);
        zustellung = context.getBean(Ereigniszustellung.class);
        empfaenger = context.getBean(Empfaenger.class);
        transaktion = new TransactionTemplate(context.getBean(PlatformTransactionManager.class));
    }

    @AfterEach
    void beende() {
        context.close();
    }

    @Test
    void einSpaeteresEventUeberholtNichtAuchWennSeineTransaktionZuerstFertigIst() throws Exception {
        CompletableFuture<Void> zweite = new CompletableFuture<>();
        CountDownLatch abgeschlossen = new CountDownLatch(1);
        transaktion.executeWithoutResult(status -> {
            zustellung.veroeffentliche("1");
            Thread.ofPlatform().start(() -> {
                transaktion.executeWithoutResult(s -> {
                    zustellung.veroeffentliche("2");
                    abgeschlossen.countDown();
                });
                zweite.complete(null);
            });
            warte(abgeschlossen);
            assertThat(empfaenger.empfangen).isEmpty();
        });
        zweite.get(5, TimeUnit.SECONDS);
        assertThat(empfaenger.empfangen).containsExactly("1", "2");
    }

    @Test
    void folgenSindBeiDerRueckkehrZugestelltUndStehenHintenAn() {
        transaktion.executeWithoutResult(status -> {
            zustellung.veroeffentliche("löst Folge aus");
            zustellung.veroeffentliche("danach");
        });
        assertThat(empfaenger.empfangen).containsExactly("löst Folge aus", "danach", "Folge");
    }

    @Test
    void zurueckgerolltesEntfaelltUndHaeltNichtsAuf() {
        transaktion.executeWithoutResult(status -> {
            zustellung.veroeffentliche("zurückgerollt");
            status.setRollbackOnly();
        });
        transaktion.executeWithoutResult(status -> zustellung.veroeffentliche("1"));
        assertThat(empfaenger.empfangen).containsExactly("1");
    }

    @Test
    void einFehlerBeimEmpfaengerHaeltNichtsAuf() {
        transaktion.executeWithoutResult(status -> {
            zustellung.veroeffentliche("Fehler");
            zustellung.veroeffentliche("1");
        });
        assertThat(empfaenger.empfangen).containsExactly("Fehler", "1");
    }

    @Test
    void nurInEinerTransaktion() {
        assertThatThrownBy(() -> zustellung.veroeffentliche("1")).isInstanceOf(IllegalStateException.class);
    }

    private static void warte(CountDownLatch latch) {
        try {
            assertThat(latch.await(5, TimeUnit.SECONDS)).isTrue();
        } catch (InterruptedException e) {
            throw new IllegalStateException(e);
        }
    }

    @Configuration
    @EnableTransactionManagement
    @Import(Ereigniszustellung.class)
    static class Konfiguration {

        @Bean
        PlatformTransactionManager transaktionen() {
            return new OhneRessource();
        }

        @Bean
        Empfaenger empfaenger(Ereigniszustellung zustellung, PlatformTransactionManager transaktionen) {
            return new Empfaenger(zustellung, new TransactionTemplate(transaktionen));
        }
    }

    static class Empfaenger {

        final List<String> empfangen = new CopyOnWriteArrayList<>();
        private final Ereigniszustellung zustellung;
        private final TransactionTemplate transaktion;

        Empfaenger(Ereigniszustellung zustellung, TransactionTemplate transaktion) {
            this.zustellung = zustellung;
            this.transaktion = transaktion;
        }

        @TransactionalEventListener
        void empfange(String event) {
            empfangen.add(event);
            if (event.equals("löst Folge aus")) {
                transaktion.executeWithoutResult(status -> zustellung.veroeffentliche("Folge"));
            }
            if (event.equals("Fehler")) {
                throw new IllegalArgumentException("absichtlich");
            }
        }
    }
}
