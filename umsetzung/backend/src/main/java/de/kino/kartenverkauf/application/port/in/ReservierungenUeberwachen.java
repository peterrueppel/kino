package de.kino.kartenverkauf.application.port.in;

/** Driving Port für das System, zeitgesteuert ausgelöst. */
public interface ReservierungenUeberwachen {

    void abgelaufeneReservierungenAufheben();
}
