package de.kino.shared.application;

public class AggregatNichtGefunden extends RuntimeException {

    public AggregatNichtGefunden(String aggregat, Object id) {
        super(aggregat + " nicht gefunden: " + id);
    }
}
