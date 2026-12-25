/** Texte aus konzeption/ux/saalbetrieb/ux.md. */
export const PLAN_FEHLER = {
  TagesablaufUnbekannt: 'Für diesen Saal gibt es an diesem Tag keinen Ablaufplan.',
  technisch: 'Der Ablaufplan konnte nicht geladen werden.',
} as const;

export const EINLASS_FEHLER = {
  KinokarteUnbekannt: 'Kein Zutritt: Diese Kinokarte gibt es nicht.',
  KinokarteGesperrt: 'Kein Zutritt: Diese Kinokarte wurde zurückgegeben.',
  KinokarteBereitsEntwertet: 'Kein Zutritt: Diese Kinokarte wurde schon gescannt.',
  FalscheVorstellung: 'Kein Zutritt: Diese Kinokarte gilt für eine andere Vorstellung.',
  VorstellungFehlt: 'Wähle zuerst die Vorstellung.',
  technisch: 'Die Kinokarte konnte nicht geprüft werden. Scanne sie noch einmal.',
} as const;
