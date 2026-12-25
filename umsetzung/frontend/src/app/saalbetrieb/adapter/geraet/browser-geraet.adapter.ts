import { Injectable } from '@angular/core';

import { GeraetPort, Kamera, KameraFehler, KameraStoerung } from '../../application/geraet.port';
import { BrowserKamera } from './browser-kamera';

const NICHT_ERLAUBT = ['NotAllowedError', 'SecurityError'];
const FEHLT = ['NotFoundError', 'OverconstrainedError'];

@Injectable()
export class BrowserGeraetAdapter extends GeraetPort {
  private audio: AudioContext | undefined;

  async kameraOeffnen(): Promise<Kamera> {
    this.tonVorbereiten();
    // Ohne HTTPS bietet der Browser gar keine Kamera an.
    const medien = navigator.mediaDevices as MediaDevices | undefined;
    if (!medien) {
      throw new KameraStoerung('KameraOhneHttps');
    }
    try {
      const video = {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      };
      return new BrowserKamera(await medien.getUserMedia({ audio: false, video }));
    } catch (ursache) {
      throw new KameraStoerung(kameraFehler(ursache));
    }
  }

  tonVorbereiten(): void {
    this.audio ??= new AudioContext();
    void this.audio.resume();
  }

  signalGeben(zutritt: boolean, mitTon: boolean): void {
    // iPhones können nicht vibrieren.
    if ('vibrate' in navigator) {
      navigator.vibrate(zutritt ? 80 : [200, 100, 200]);
    }
    if (!mitTon) {
      return;
    }
    if (zutritt) {
      this.ton('sine', 880, 0, 0.15);
    } else {
      this.ton('square', 220, 0, 0.25);
      this.ton('square', 220, 0.35, 0.25);
    }
  }

  private ton(form: OscillatorType, frequenz: number, start: number, dauer: number): void {
    const audio = this.audio;
    if (!audio) {
      return;
    }
    const quelle = audio.createOscillator();
    const lautstaerke = audio.createGain();
    quelle.type = form;
    quelle.frequency.value = frequenz;
    lautstaerke.gain.value = 0.15;
    quelle.connect(lautstaerke).connect(audio.destination);
    quelle.start(audio.currentTime + start);
    quelle.stop(audio.currentTime + start + dauer);
  }
}

function kameraFehler(ursache: unknown): KameraFehler {
  const name = ursache instanceof DOMException || ursache instanceof Error ? ursache.name : '';
  if (NICHT_ERLAUBT.includes(name)) {
    return 'KameraNichtErlaubt';
  }
  return FEHLT.includes(name) ? 'KameraFehlt' : 'KameraBelegt';
}
