/** Texte aus konzeption/ux/saalbetrieb/. */
export const PLAN_FEHLER = {
  TagesablaufUnbekannt: 'Für diesen Saal gibt es an diesem Tag keinen Ablaufplan.',
  technisch: 'Der Ablaufplan konnte nicht geladen werden.',
} as const;

export const AUSWAHL_FEHLER = {
  technisch: 'Die Vorstellungen konnten nicht geladen werden.',
} as const;

export const EINLASS_FEHLER = {
  KinokarteUnbekannt: 'Kein Zutritt: Diese Kinokarte gibt es nicht.',
  KinokarteGesperrt: 'Kein Zutritt: Diese Kinokarte wurde zurückgegeben.',
  KinokarteBereitsEntwertet: 'Kein Zutritt: Diese Kinokarte wurde schon gescannt.',
  FalscheVorstellung: 'Kein Zutritt: Diese Kinokarte gilt für eine andere Vorstellung.',
  KeinEinlass: 'Kein Zutritt: Für diese Vorstellung ist gerade kein Einlass.',
  KartennummerFehlt: 'Gib die Kartennummer ein.',
  VorstellungFehlt: 'Wähle zuerst die Vorstellung.',
  technisch: 'Die Kinokarte konnte nicht geprüft werden. Scanne sie noch einmal.',
} as const;

export const KAMERA_FEHLER = {
  VorstellungFehlt: EINLASS_FEHLER.VorstellungFehlt,
  KameraNichtErlaubt:
    'Der Browser darf die Kamera nicht benutzen. Erlaube sie in den Einstellungen des Browsers für diese Seite oder gib die Kartennummer ein.',
  KameraOhneHttps:
    'Die Kamera geht nur über eine sichere Verbindung (HTTPS). Gib die Kartennummer ein oder nutze einen Scanner.',
  KameraFehlt: 'Dieses Gerät hat keine Kamera. Gib die Kartennummer ein oder nutze einen Scanner.',
  KameraBelegt:
    'Die Kamera lässt sich nicht starten. Schließe andere Apps, die sie benutzen, und versuche es noch einmal.',
} as const;
