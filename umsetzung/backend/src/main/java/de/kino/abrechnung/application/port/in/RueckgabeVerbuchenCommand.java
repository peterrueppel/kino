package de.kino.abrechnung.application.port.in;

import de.kino.abrechnung.domain.model.Geldbetrag;
import de.kino.abrechnung.domain.model.VorstellungId;
import java.util.List;

public record RueckgabeVerbuchenCommand(VorstellungId vorstellungId, List<String> kartennummern, Geldbetrag betrag) {
}
