/**
 * Startet die Oberfläche mit HTTPS für Geräte im selben WLAN, nur für Proben: npm run start:https -- 192.168.178.61
 * Das Zertifikat ist selbst ausgestellt, der Browser warnt deshalb einmal. Es bleibt samt Schlüssel auf diesem Rechner.
 */
import { execFileSync, spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync } from 'node:fs';
import { isIPv4 } from 'node:net';

const PORT = '4300';
const adresse = process.argv[2] ?? '';
if (!isIPv4(adresse)) {
  console.error('Aufruf: npm run start:https -- <IPv4-Adresse dieses Rechners im WLAN>');
  process.exit(1);
}

const ordner = '.zertifikat';
const zertifikat = `${ordner}/${adresse}.pem`;
const schluessel = `${ordner}/${adresse}.key`;
if (!existsSync(zertifikat) || !gueltig()) {
  mkdirSync(ordner, { recursive: true, mode: 0o700 });
  const namen = `subjectAltName=IP:${adresse},IP:127.0.0.1,DNS:localhost`;
  const angaben = [
    '-subj',
    '/CN=Kino Probe',
    '-addext',
    namen,
    '-addext',
    'extendedKeyUsage=serverAuth',
  ];
  const art = ['-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '30'];
  execFileSync('openssl', ['req', ...art, ...angaben, '-keyout', schluessel, '-out', zertifikat], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  chmodSync(schluessel, 0o600);
}

console.log(`Auf dem Handy öffnen: https://${adresse}:${PORT}/anmelden`);
const ssl = ['--ssl', '--ssl-cert', zertifikat, '--ssl-key', schluessel];
const ng = spawn('npx', ['ng', 'serve', '--host', '0.0.0.0', '--port', PORT, ...ssl], {
  stdio: 'inherit',
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => ng.kill(signal));
}
ng.on('exit', (code) => process.exit(code ?? 0));

/** Noch mindestens einen Tag. */
function gueltig() {
  try {
    execFileSync('openssl', ['x509', '-checkend', '86400', '-noout', '-in', zertifikat], {
      stdio: 'ignore',
    });
    return true;
  } catch {
    return false;
  }
}
