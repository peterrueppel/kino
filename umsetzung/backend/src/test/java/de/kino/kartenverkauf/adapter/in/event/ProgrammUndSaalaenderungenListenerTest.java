package de.kino.kartenverkauf.adapter.in.event;

import static org.assertj.core.api.Assertions.assertThat;

import de.kino.kartenverkauf.application.port.in.ProgrammUndSaalaenderungenUebernehmen;
import de.kino.kartenverkauf.application.port.in.VorstellungUebernehmenCommand;
import de.kino.kartenverkauf.domain.model.SaalUnbekannt;
import de.kino.programm.api.FreigegebeneVorstellung;
import de.kino.programm.api.WochenplanFreigegeben;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;

class ProgrammUndSaalaenderungenListenerTest {

    private final ProgrammUndSaalaenderungenUebernehmen aenderungen =
            Mockito.mock(ProgrammUndSaalaenderungenUebernehmen.class);

    @Test
    void eineScheiterndeVorstellungHaeltDieFolgendenNichtAuf() {
        Mockito.doThrow(new SaalUnbekannt()).doNothing().when(aenderungen).vorstellungUebernehmen(Mockito.any());

        new ProgrammUndSaalaenderungenListener(aenderungen).wochenplanFreigegeben(new WochenplanFreigegeben(
                UUID.randomUUID(), LocalDate.parse("2027-01-07"), List.of(vorstellung("Erste"), vorstellung("Zweite"))));

        ArgumentCaptor<VorstellungUebernehmenCommand> commands =
                ArgumentCaptor.forClass(VorstellungUebernehmenCommand.class);
        Mockito.verify(aenderungen, Mockito.times(2)).vorstellungUebernehmen(commands.capture());
        assertThat(commands.getAllValues()).extracting(VorstellungUebernehmenCommand::titel)
                .containsExactly("Erste", "Zweite");
    }

    private static FreigegebeneVorstellung vorstellung(String titel) {
        Instant beginn = Instant.parse("2027-01-08T19:00:00Z");
        return new FreigegebeneVorstellung(UUID.randomUUID(), "KONZERT", titel, null, UUID.randomUUID(), "Saal 1", 10,
                beginn, beginn.plusSeconds(3600), List.of(), null, new BigDecimal("11.00"), "EUR");
    }
}
