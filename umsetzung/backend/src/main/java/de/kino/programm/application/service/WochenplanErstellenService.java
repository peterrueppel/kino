package de.kino.programm.application.service;

import de.kino.programm.application.port.in.FilmAnlegenCommand;
import de.kino.programm.application.port.in.FilmAuswahl;
import de.kino.programm.application.port.in.FilmKorrigierenCommand;
import de.kino.programm.application.port.in.FilmeZurPlanungAnzeigenQuery;
import de.kino.programm.application.port.in.FilmplakatZuordnenCommand;
import de.kino.programm.application.port.in.PlanungsAnsicht;
import de.kino.programm.application.port.in.SaalAuswahl;
import de.kino.programm.application.port.in.SaeleZurPlanungAnzeigenQuery;
import de.kino.programm.application.port.in.VerleihvorgabeErfassenCommand;
import de.kino.programm.application.port.in.VorstellungAbsetzenCommand;
import de.kino.programm.application.port.in.VorstellungEntfernenCommand;
import de.kino.programm.application.port.in.VorstellungPlanenCommand;
import de.kino.programm.application.port.in.WerbungZuordnenCommand;
import de.kino.programm.application.port.in.WochenplanAnlegenCommand;
import de.kino.programm.application.port.in.WochenplanErstellen;
import de.kino.programm.application.port.in.WochenplanFreigebenCommand;
import de.kino.programm.application.port.in.WochenplanungAnzeigenQuery;
import de.kino.programm.application.port.in.ZusatzvorstellungPlanenCommand;
import de.kino.programm.application.port.out.FilmRepository;
import de.kino.programm.application.port.out.ProgrammEreignisse;
import de.kino.programm.application.port.out.SaalRepository;
import de.kino.programm.application.port.out.WochenplanRepository;
import de.kino.programm.application.port.out.WochenplanVerteiler;
import de.kino.programm.domain.model.Belegung;
import de.kino.programm.domain.model.Film;
import de.kino.programm.domain.model.FilmId;
import de.kino.programm.domain.model.Saal;
import de.kino.programm.domain.model.Vorstellung;
import de.kino.programm.domain.model.VorstellungId;
import de.kino.programm.domain.model.Vorstellungsangaben;
import de.kino.programm.domain.model.Wochenplan;
import de.kino.programm.domain.model.WochenplanId;
import de.kino.programm.domain.model.WochenplanUnbekannt;
import de.kino.programm.domain.service.Planveroeffentlichung;
import de.kino.programm.domain.service.Vorstellungsplanung;
import de.kino.programm.domain.service.Wochenplanabgrenzung;
import de.kino.shared.application.AggregatNichtGefunden;
import java.text.Collator;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WochenplanErstellenService implements WochenplanErstellen {

    private static final int KINOWOCHE = 7;

    private final FilmRepository filme;
    private final SaalRepository saele;
    private final WochenplanRepository wochenplaene;
    private final WochenplanVerteiler verteiler;
    private final ProgrammEreignisse ereignisse;
    private final Clock uhr;
    private final Vorstellungsplanung vorstellungsplanung = new Vorstellungsplanung();
    private final Wochenplanabgrenzung wochenplanabgrenzung = new Wochenplanabgrenzung();

    public WochenplanErstellenService(FilmRepository filme, SaalRepository saele, WochenplanRepository wochenplaene,
            WochenplanVerteiler verteiler, ProgrammEreignisse ereignisse, Clock uhr) {
        this.filme = filme;
        this.saele = saele;
        this.wochenplaene = wochenplaene;
        this.verteiler = verteiler;
        this.ereignisse = ereignisse;
        this.uhr = uhr;
    }

    @Override
    @Transactional
    public FilmId filmAnlegen(FilmAnlegenCommand command) {
        Film film = Film.filmAnlegen(command.titel(), command.laufzeit(), command.altersfreigabe());
        speichere(film);
        return film.id();
    }

    @Override
    @Transactional
    public void filmKorrigieren(FilmKorrigierenCommand command) {
        Film film = lade(command.filmId());
        film.filmKorrigieren(command.titel(), command.laufzeit(), command.altersfreigabe());
        speichere(film);
    }

    @Override
    @Transactional
    public void verleihvorgabeErfassen(VerleihvorgabeErfassenCommand command) {
        Film film = lade(command.filmId());
        film.verleihvorgabeErfassen(command.vorgabe());
        speichere(film);
    }

    @Override
    @Transactional
    public void werbungZuordnen(WerbungZuordnenCommand command) {
        Film film = lade(command.filmId());
        film.werbungZuordnen(command.werbung());
        speichere(film);
    }

    @Override
    @Transactional
    public void filmplakatZuordnen(FilmplakatZuordnenCommand command) {
        Film film = lade(command.filmId());
        film.filmplakatZuordnen(command.filmplakat());
        speichere(film);
    }

    @Override
    @Transactional
    public WochenplanId wochenplanAnlegen(WochenplanAnlegenCommand command) {
        Wochenplan plan = Wochenplan.wochenplanAnlegen(command.ersterTag());
        wochenplanabgrenzung.pruefeEindeutigkeit(planZuTag(command.ersterTag()));
        speichere(plan);
        return plan.id();
    }

    @Override
    @Transactional
    public VorstellungId vorstellungPlanen(VorstellungPlanenCommand c) {
        PlanMitNachbarn geladen = ladeMitNachbarn(c.wochenplanId());
        Wochenplan plan = geladen.plan();
        Vorstellung neue = bestimme(new Vorstellungsangaben(
                c.art(), c.saalId(), c.beginn(), c.filmId(), c.titel(), c.dauer(), c.kartenpreis()));
        VorstellungId id = plan.vorstellungPlanen(neue, geladen.belegungenDerNachbarn());
        speichere(plan);
        return id;
    }

    @Override
    @Transactional
    public void vorstellungEntfernen(VorstellungEntfernenCommand command) {
        Wochenplan plan = lade(command.wochenplanId());
        plan.vorstellungEntfernen(command.vorstellungId());
        speichere(plan);
    }

    /** Ein Fehlschlag beim Übermitteln macht die Freigabe nicht rückgängig, darum kümmert sich der Adapter. */
    @Override
    @Transactional
    public void wochenplanFreigeben(WochenplanFreigebenCommand command) {
        PlanMitNachbarn geladen = ladeMitNachbarn(command.wochenplanId());
        Wochenplan plan = geladen.plan();
        plan.wochenplanFreigeben(geladen.belegungenDerNachbarn(),
                new Planveroeffentlichung(Wochenplansichten.saeleDes(plan, saele)));
        speichere(plan);
        verteiler.uebermitteln(Wochenplansichten.oeffentlich(plan, saele));
    }

    @Override
    @Transactional
    public void vorstellungAbsetzen(VorstellungAbsetzenCommand command) {
        Wochenplan plan = lade(command.wochenplanId());
        plan.vorstellungAbsetzen(command.vorstellungId(), uhr.instant());
        speichere(plan);
    }

    @Override
    @Transactional
    public VorstellungId zusatzvorstellungPlanen(ZusatzvorstellungPlanenCommand c) {
        PlanMitNachbarn geladen = ladeMitNachbarn(c.wochenplanId());
        Wochenplan plan = geladen.plan();
        Vorstellung neue = bestimme(new Vorstellungsangaben(
                c.art(), c.saalId(), c.beginn(), c.filmId(), c.titel(), c.dauer(), c.kartenpreis()));
        Saal saal = saele.finde(c.saalId()).orElseThrow();
        VorstellungId id = plan.zusatzvorstellungPlanen(neue, geladen.belegungenDerNachbarn(),
                new Planveroeffentlichung(Map.of(saal.id(), saal)), uhr.instant());
        speichere(plan);
        return id;
    }

    @Override
    @Transactional(readOnly = true)
    public PlanungsAnsicht wochenplanungAnzeigen(WochenplanungAnzeigenQuery query) {
        return Wochenplansichten.planung(planZuTag(query.tag()).orElseThrow(WochenplanUnbekannt::new), saele);
    }

    /** Säle, für die an dem Tag noch keine Größe gilt, fehlen. */
    @Override
    @Transactional(readOnly = true)
    public List<SaalAuswahl> saeleZurPlanungAnzeigen(SaeleZurPlanungAnzeigenQuery query) {
        return saele.findeAlle().stream()
                .map(saele::finde)
                .flatMap(Optional::stream)
                .sorted(Comparator.comparing(Saal::name).thenComparing(saal -> saal.id().value()))
                .flatMap(saal -> saal.groesseAm(query.tag()).stream()
                        .map(groesse -> new SaalAuswahl(saal.id(), saal.name(), groesse.platzanzahl())))
                .toList();
    }

    private Vorstellung bestimme(Vorstellungsangaben angaben) {
        return vorstellungsplanung.bestimme(angaben,
                Optional.ofNullable(angaben.filmId()).flatMap(filme::finde), saele.finde(angaben.saalId()));
    }

    /**
     * Lädt den Wochenplan zusammen mit denen der Nachbarwochen. Gesperrt werden sie dabei immer nach ihrem ersten Tag und vor
     * den Sälen, damit sich gleichzeitige Änderungen an benachbarten Wochen nicht verklemmen.
     */
    private PlanMitNachbarn ladeMitNachbarn(WochenplanId id) {
        LocalDate ersterTag = wochenplaene.findeErstenTag(id).orElseThrow(() -> unbekannt(id));
        Optional<Wochenplan> vorige = planZuTag(ersterTag.minusDays(KINOWOCHE));
        Wochenplan plan = lade(id);
        Optional<Wochenplan> folgende = planZuTag(ersterTag.plusDays(KINOWOCHE));
        return new PlanMitNachbarn(plan, wochenplanabgrenzung.belegungenDerNachbarn(
                Stream.of(vorige, folgende).flatMap(Optional::stream).toList()));
    }

    private Optional<Wochenplan> planZuTag(LocalDate tag) {
        return wochenplaene.findeZuTag(tag).flatMap(wochenplaene::finde);
    }

    private Film lade(FilmId id) {
        return filme.finde(id).orElseThrow(() -> new AggregatNichtGefunden("Film", id.value()));
    }

    private Wochenplan lade(WochenplanId id) {
        return wochenplaene.finde(id).orElseThrow(() -> unbekannt(id));
    }

    private static AggregatNichtGefunden unbekannt(WochenplanId id) {
        return new AggregatNichtGefunden("Wochenplan", id.value());
    }

    private void speichere(Film film) {
        filme.speichere(film);
        ereignisse.veroeffentliche(film.entnehmeEvents());
    }

    private void speichere(Wochenplan plan) {
        wochenplaene.speichere(plan);
        ereignisse.veroeffentliche(plan.entnehmeEvents());
    }

    @Override
    @Transactional(readOnly = true)
    public List<FilmAuswahl> filmeZurPlanungAnzeigen(FilmeZurPlanungAnzeigenQuery query) {
        return filme.findeAlle().stream()
                .map(filme::finde)
                .flatMap(Optional::stream)
                .sorted(nachTitel())
                .map(WochenplanErstellenService::zuFilmAuswahl)
                .toList();
    }

    /** Deutsche Sortierung, Wort für Wort („Der Pate“ vor „Derby“). Bei gleichem Titel entscheidet die FilmId, damit die Reihenfolge immer dieselbe ist. */
    private static Comparator<Film> nachTitel() {
        return Comparator.comparing(WochenplanErstellenService::woerter, wortFuerWort())
                .thenComparing(film -> film.id().value());
    }

    private static String[] woerter(Film film) {
        return film.titel().strip().split("\\s+");
    }

    /** Erst zählen in allen Wörtern nur die Buchstaben, Schreibweise und Akzente entscheiden nur bei Gleichstand. */
    private static Comparator<String[]> wortFuerWort() {
        Collator buchstaben = Collator.getInstance(Locale.GERMAN);
        buchstaben.setStrength(Collator.PRIMARY);
        Collator genau = Collator.getInstance(Locale.GERMAN);
        Comparator<String[]> nachBuchstaben = (a, b) -> Arrays.compare(a, b, buchstaben);
        return nachBuchstaben.thenComparing((a, b) -> Arrays.compare(a, b, genau));
    }

    private static FilmAuswahl zuFilmAuswahl(Film film) {
        return new FilmAuswahl(film.id(), film.titel(), film.laufzeit(), film.altersfreigabe(),
                film.verleihvorgaben(), film.werbung(), film.dauerAlsFilmvorstellung(),
                film.filmplakat().orElse(null));
    }

    private record PlanMitNachbarn(Wochenplan plan, List<Belegung> belegungenDerNachbarn) {
    }
}
