package de.kino.shared.domain;

/** Identity eines Aggregats oder einer Entity. Nach außen erscheint nur ihr Wert. */
public interface Kennung {

    Object value();
}
