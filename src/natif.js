// Application Android et iOS : ce que le téléphone apporte en plus du site.
// Ce fichier n'est chargé que par « node build.mjs app ». Les autres versions reçoivent src/natif-web.js.
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';

const SITE = 'https://awb69.github.io/aya/', CLE = 'khizana', JOURS = 14, IDS = Array.from({ length: JOURS }, (_, i) => ({ id: 100 + i }));
const taire = p => p.catch(() => 0); let te, tr, attente = null;
const garder = () => { clearTimeout(te); if (attente) { const value = JSON.stringify(attente); attente = null; return taire(Preferences.set({ key: CLE, value })); } };

export default {
  // Sauvegarde durable : le téléphone peut vider la mémoire du navigateur intégré, pas celle de l'application
  async lire() { try { const { value } = await Preferences.get({ key: CLE }); return value ? JSON.parse(value) : null; } catch { return null; } },
  ecrire(s) { attente = s; clearTimeout(te); te = setTimeout(garder, 700); },
  adresse: (p, u) => SITE + (p ? p + '/' : '') + (u ? '#v' + u : ''),
  partager: (title, text, url) => taire(Share.share({ title, text, url, dialogTitle: 'Partager' })),
  async exporter(nom, contenu) { const { uri } = await Filesystem.writeFile({ path: nom, data: contenu, directory: Directory.Cache, encoding: Encoding.UTF8 }); await taire(Share.share({ title: nom, files: [uri] })); },
  ouvrir: url => taire(Browser.open({ url, toolbarColor: '#0b0b0b' })),
  eveille: oui => taire(oui ? KeepAwake.keepAwake() : KeepAwake.allowSleep()),
  plein: oui => taire(oui ? SystemBars.hide() : SystemBars.show()),
  // Rappels de révision : un par jour, seulement les jours où un bloc est à revoir
  async autoriser() { try { let { display } = await LocalNotifications.checkPermissions(); if (display !== 'granted') ({ display } = await LocalNotifications.requestPermissions()); return display === 'granted'; } catch { return false; } },
  rappels(faire) { // « faire » rend la liste [{ quand: Date, texte }]
    clearTimeout(tr); tr = setTimeout(async () => {
      try {
        const L = faire(); await LocalNotifications.cancel({ notifications: IDS }); if (!L.length || (await LocalNotifications.checkPermissions()).display !== 'granted') return;
        await LocalNotifications.schedule({ notifications: L.slice(0, JOURS).map((r, i) => ({ id: 100 + i, title: 'آية', body: r.texte, schedule: { at: r.quand, allowWhileIdle: true }, channelId: 'revision', extra: { vers: 'revision' } })) });
      } catch { }
    }, 1200);
  },
  brancher({ retour, aller, reveil }) {
    taire(SystemBars.setStyle({ style: SystemBarsStyle.Dark }));
    App.addListener('backButton', () => { if (!retour()) App.minimizeApp(); });
    App.addListener('resume', reveil); App.addListener('pause', garder); // on n'attend pas si l'application se ferme
    const lien = url => { const m = /^aya:\/\/(.*)$/.exec(url || ''); if (m) aller(decodeURIComponent(m[1]).replace(/\/$/, '')); };
    App.addListener('appUrlOpen', e => lien(e.url)); taire(App.getLaunchUrl().then(r => lien(r?.url)));
    LocalNotifications.addListener('localNotificationActionPerformed', e => aller(e.notification.extra?.vers || 'revision'));
    if (Capacitor.getPlatform() === 'android') taire(LocalNotifications.createChannel({ id: 'revision', name: 'Rappels de révision', description: 'Un rappel les jours où un bloc est à revoir', importance: 3 }));
  },
  pret: () => taire(SplashScreen.hide({ fadeOutDuration: 200 }))
};
