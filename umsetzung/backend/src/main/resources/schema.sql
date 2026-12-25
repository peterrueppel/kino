-- Outbox: Events zwischen den Kontexten warten hier, bis jeder Empfänger sie verarbeitet hat (ADR 0001).
-- Die Tabellen der Aggregate legt Hibernate an.

create table if not exists outbox_reihe (
    id         int primary key,
    letzte_nr  bigint not null
);
insert into outbox_reihe (id, letzte_nr) select 1, 0 where not exists (select 1 from outbox_reihe);

create table if not exists outbox_ereignis (
    nr      bigint primary key,
    typ     varchar(255) not null,
    inhalt  text not null
);

create table if not exists outbox_zustellung (
    empfaenger         varchar(50) not null,
    ereignis_nr        bigint not null references outbox_ereignis (nr),
    teil               int not null,
    stand              varchar(20) not null,
    versuche           int not null,
    naechster_versuch  timestamp with time zone not null,
    primary key (empfaenger, ereignis_nr, teil)
);
