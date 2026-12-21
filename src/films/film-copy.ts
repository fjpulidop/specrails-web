import type { LanguageId } from "@/lib/i18n";

interface FilmUi {
  episode: string;
  loading: string;
  play: string;
  pause: string;
  mute: string;
  seek: string;
  fullscreen: string;
  soundOn: string;
}

/** The player's own words. */
export const FILM_UI: Record<LanguageId, FilmUi> = {
  en: { episode: "Ep.", loading: "Opening the apps…", play: "Play", pause: "Pause", mute: "Mute", seek: "Go to a moment", fullscreen: "Full screen", soundOn: "Turn sound on" },
  es: { episode: "Ep.", loading: "Abriendo las apps…", play: "Reproducir", pause: "Pausar", mute: "Silenciar", seek: "Ir a un momento", fullscreen: "Pantalla completa", soundOn: "Activar sonido" },
  fr: { episode: "Ép.", loading: "Ouverture des applications…", play: "Lire", pause: "Pause", mute: "Couper le son", seek: "Aller à un moment", fullscreen: "Plein écran", soundOn: "Activer le son" },
  de: { episode: "Folge", loading: "Die Apps werden geöffnet…", play: "Abspielen", pause: "Pause", mute: "Stumm schalten", seek: "Zu einer Stelle springen", fullscreen: "Vollbild", soundOn: "Ton einschalten" },
  pt: { episode: "Ep.", loading: "A abrir as aplicações…", play: "Reproduzir", pause: "Pausar", mute: "Silenciar", seek: "Ir para um momento", fullscreen: "Ecrã inteiro", soundOn: "Ativar som" },
  it: { episode: "Ep.", loading: "Apertura delle app…", play: "Riproduci", pause: "Pausa", mute: "Disattiva audio", seek: "Vai a un momento", fullscreen: "Schermo intero", soundOn: "Attiva audio" },
  zh: { episode: "Ep.", loading: "正在打开应用…", play: "播放", pause: "暂停", mute: "静音", seek: "跳转到某一刻", fullscreen: "全屏", soundOn: "开启声音" },
  ja: { episode: "Ep.", loading: "アプリを開いています…", play: "再生", pause: "一時停止", mute: "ミュート", seek: "再生位置を移動", fullscreen: "全画面", soundOn: "音声をオン" },
};
