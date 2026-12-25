package de.kino.shared.adapter.web;

import de.kino.shared.domain.Kennung;
import java.math.BigDecimal;
import org.springframework.stereotype.Component;
import tools.jackson.core.JsonGenerator;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.module.SimpleModule;
import tools.jackson.databind.ser.std.StdSerializer;

/** Typen laut API-Vertrag: Kennungen als ihr Wert, Dezimalzahlen als Zeichenkette. */
@Component
class VertragsformatModul extends SimpleModule {

    VertragsformatModul() {
        super("vertragsformat");
        addSerializer(new StdSerializer<Kennung>(Kennung.class) {
            @Override
            public void serialize(Kennung kennung, JsonGenerator json, SerializationContext kontext) {
                json.writeString(kennung.value().toString());
            }
        });
        addSerializer(new StdSerializer<BigDecimal>(BigDecimal.class) {
            @Override
            public void serialize(BigDecimal zahl, JsonGenerator json, SerializationContext kontext) {
                json.writeString(zahl.toPlainString());
            }
        });
    }
}
