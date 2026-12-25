package de.kino.abrechnung.adapter.out.persistence;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface VorstellungsabrechnungJpaRepository extends JpaRepository<VorstellungsabrechnungJpaEntity, UUID> {

    @Query("select v.id from VorstellungsabrechnungJpaEntity v where v.beginn >= :von and v.beginn < :vor")
    List<UUID> findeIdsMitBeginn(Instant von, Instant vor);

    /** Ohne Position ist die Summe leer und der Vergleich nicht erfüllt. Die feste Reihenfolge beugt Verklemmungen vor. */
    @Query("""
            select v.id from VorstellungsabrechnungJpaEntity v
            where v.verkaufteKinokarten <> (select sum(p.verkaufteKinokarten)
                    from WochenabrechnungJpaEntity w join w.positionen p where p.vorstellungId = v.id)
               or v.einnahmen <> (select sum(p.einnahmen)
                    from WochenabrechnungJpaEntity w join w.positionen p where p.vorstellungId = v.id)
            order by v.beginn, v.id""")
    List<UUID> findeIdsMitAbweichung();
}
