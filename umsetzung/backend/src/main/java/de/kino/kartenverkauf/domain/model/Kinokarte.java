package de.kino.kartenverkauf.domain.model;

public record Kinokarte(Kartennummer kartennummer, Auftragsnummer auftragsnummer, Sitzplatz sitzplatz, Geldbetrag preis,
        Kartenstatus status) {

    public boolean istGueltig() {
        return status == Kartenstatus.GUELTIG;
    }

    Kinokarte zurueckgegeben() {
        return new Kinokarte(kartennummer, auftragsnummer, sitzplatz, preis, Kartenstatus.ZURUECKGEGEBEN);
    }

    VerkaufteKinokarte alsVerkaufte() {
        return new VerkaufteKinokarte(kartennummer, sitzplatz, preis);
    }
}
