package de.kino.shared.domain;

import java.util.ArrayList;
import java.util.List;

/** Basis aller Aggregate: sammelt die Domain Events bis zur Veröffentlichung. */
public abstract class AggregateRoot {

    private final List<Object> events = new ArrayList<>();

    protected void registriere(Object event) {
        events.add(event);
    }

    /** Liefert die gesammelten Events und leert die Sammlung. */
    public List<Object> entnehmeEvents() {
        List<Object> entnommen = List.copyOf(events);
        events.clear();
        return entnommen;
    }
}
