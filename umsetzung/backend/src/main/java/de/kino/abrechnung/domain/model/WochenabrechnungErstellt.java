package de.kino.abrechnung.domain.model;

import java.time.LocalDate;

public record WochenabrechnungErstellt(WochenabrechnungId wochenabrechnungId, LocalDate ersterTag) {
}
