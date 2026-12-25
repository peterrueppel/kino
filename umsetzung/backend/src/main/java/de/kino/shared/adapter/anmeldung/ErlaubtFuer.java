package de.kino.shared.adapter.anmeldung;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Aufrufbar mit mindestens einer dieser Rollen. An der Methode gilt vor der an der Klasse. */
@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
public @interface ErlaubtFuer {

    Rolle[] value();
}
