import series from "../../public/videos/episodes.json";
import type { LanguageId } from "@/lib/i18n";

/**
 * The Specrails video series. Episodes are HTML players under
 * `public/videos/` (canvas animation + a recorded score) that take `?lang=`
 * for any of the eight site languages.
 */
export const VIDEO_IDS = ["ep0", "ep1", "ep2", "ep3", "ep4", "ep5", "ep6", "ep7", "ep8", "ep9"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];

export interface VideoEntry {
  id: VideoId;
  episode: number;
  /** Player path under `public/`; absent while the episode is in production. */
  src?: string;
  duration?: string;
}

/** In series order. `id` names the player file (`specrails-<id>.html`) and its music (`specrails-<id>-music.m4a`). */
export const VIDEOS: VideoEntry[] = VIDEO_IDS.map((id, episode) => ({
  id, episode, src: `/videos/specrails-${id}.html`,
  duration: `0:${18 + 7 * series.en[episode].cues.length}`,
}));

function localizedEpisodes(language: LanguageId) {
  return Object.fromEntries(VIDEO_IDS.map((id, index) => [id, series[language][index]])) as VideosCopy["videos"];
}

/** The episode the Learn page opens on: the overview, the series' way in. */
export const FEATURED_EPISODE = 0;

export interface VideosCopy {
  nav: string;
  seoTitle: string;
  eyebrow: string;
  title: string;
  intro: string;
  episode: string;
  play: string;
  /** Puts the embedded player itself into fullscreen. */
  fullscreen: string;
  close: string;
  comingSoon: string;
  /** Heading of the episode list under the player. */
  moreEpisodes: string;
  playerTitle: string;
  /** "Up next" overlay shown when an embedded episode ends. */
  upNext: string;
  watchNext: string;
  replay: string;
  cancel: string;
  allEpisodes: string;
  /** Countdown before the next episode starts; `{n}` is the seconds left. */
  startsIn: string;
  prevEpisode: string;
  nextEpisode: string;
  transcript: string;
  videos: Record<VideoId, { title: string; summary: string; cues: string[] }>;
}

export const VIDEOS_COPY: Record<LanguageId, VideosCopy> = {
  en: {
    nav: "Learn", seoTitle: "Learn Specrails — short video episodes, one concept at a time",
    eyebrow: "Learn · video series", title: "Learn Specrails, one concept at a time.",
    transcript: "Transcript",
    intro: "Short tours of the Desktop and Companion demos.",
    episode: "Episode", play: "Play episode",
    fullscreen: "Full screen", close: "Close player", comingSoon: "Coming soon", moreEpisodes: "More episodes", playerTitle: "Video player",
    upNext: "Up next", watchNext: "Watch next", replay: "Replay", cancel: "Cancel", allEpisodes: "All episodes",
    startsIn: "Starts in {n} s", prevEpisode: "Previous episode", nextEpisode: "Next episode",
    videos: localizedEpisodes("en"),
  },
  es: {
    nav: "Aprende", seoTitle: "Aprende Specrails — episodios cortos, concepto a concepto",
    eyebrow: "Aprende · serie de vídeos", title: "Aprende Specrails, concepto a concepto.",
    transcript: "Transcripción",
    intro: "Recorridos breves por las demos de Desktop y Companion.",
    episode: "Episodio", play: "Reproducir episodio",
    fullscreen: "Pantalla completa", close: "Cerrar reproductor", comingSoon: "Próximamente", moreEpisodes: "Más episodios", playerTitle: "Reproductor de vídeo",
    upNext: "A continuación", watchNext: "Ver el siguiente", replay: "Volver a ver", cancel: "Cancelar", allEpisodes: "Todos los episodios",
    startsIn: "Empieza en {n} s", prevEpisode: "Episodio anterior", nextEpisode: "Episodio siguiente",
    videos: localizedEpisodes("es"),
  },
  fr: {
    nav: "Apprendre", seoTitle: "Apprendre Specrails — de courts épisodes, un concept à la fois",
    eyebrow: "Apprendre · série vidéo", title: "Apprenez Specrails, un concept à la fois.",
    transcript: "Transcription",
    intro: "Visites guidées des démos Desktop et Companion.",
    episode: "Épisode", play: "Lire l’épisode",
    fullscreen: "Plein écran", close: "Fermer le lecteur", comingSoon: "Bientôt", moreEpisodes: "Autres épisodes", playerTitle: "Lecteur vidéo",
    upNext: "À suivre", watchNext: "Regarder la suite", replay: "Revoir", cancel: "Annuler", allEpisodes: "Tous les épisodes",
    startsIn: "Début dans {n} s", prevEpisode: "Épisode précédent", nextEpisode: "Épisode suivant",
    videos: localizedEpisodes("fr"),
  },
  de: {
    nav: "Lernen", seoTitle: "Specrails lernen — kurze Episoden, ein Konzept nach dem anderen",
    eyebrow: "Lernen · Videoreihe", title: "Lerne Specrails, ein Konzept nach dem anderen.",
    transcript: "Transkript",
    intro: "Kurze Rundgänge durch die Demos von Desktop und Companion.",
    episode: "Episode", play: "Episode abspielen",
    fullscreen: "Vollbild", close: "Player schließen", comingSoon: "Demnächst", moreEpisodes: "Weitere Episoden", playerTitle: "Videoplayer",
    upNext: "Als Nächstes", watchNext: "Weiterschauen", replay: "Nochmal ansehen", cancel: "Abbrechen", allEpisodes: "Alle Episoden",
    startsIn: "Startet in {n} s", prevEpisode: "Vorherige Episode", nextEpisode: "Nächste Episode",
    videos: localizedEpisodes("de"),
  },
  pt: {
    nav: "Aprender", seoTitle: "Aprenda Specrails — episódios curtos, um conceito de cada vez",
    eyebrow: "Aprender · série de vídeos", title: "Aprenda Specrails, um conceito de cada vez.",
    transcript: "Transcrição",
    intro: "Visitas rápidas às demonstrações do Desktop e do Companion.",
    episode: "Episódio", play: "Reproduzir episódio",
    fullscreen: "Tela cheia", close: "Fechar player", comingSoon: "Em breve", moreEpisodes: "Mais episódios", playerTitle: "Player de vídeo",
    upNext: "A seguir", watchNext: "Assistir ao próximo", replay: "Ver de novo", cancel: "Cancelar", allEpisodes: "Todos os episódios",
    startsIn: "Começa em {n} s", prevEpisode: "Episódio anterior", nextEpisode: "Próximo episódio",
    videos: localizedEpisodes("pt"),
  },
  it: {
    nav: "Impara", seoTitle: "Impara Specrails — episodi brevi, un concetto alla volta",
    eyebrow: "Impara · serie video", title: "Impara Specrails, un concetto alla volta.",
    transcript: "Trascrizione",
    intro: "Brevi tour delle demo di Desktop e Companion.",
    episode: "Episodio", play: "Riproduci episodio",
    fullscreen: "Schermo intero", close: "Chiudi player", comingSoon: "Prossimamente", moreEpisodes: "Altri episodi", playerTitle: "Player video",
    upNext: "Prossimo", watchNext: "Guarda il prossimo", replay: "Rivedi", cancel: "Annulla", allEpisodes: "Tutti gli episodi",
    startsIn: "Inizia tra {n} s", prevEpisode: "Episodio precedente", nextEpisode: "Episodio successivo",
    videos: localizedEpisodes("it"),
  },
  zh: {
    nav: "学习", seoTitle: "学习 Specrails —— 短视频，一次讲透一个概念",
    eyebrow: "学习 · 视频系列", title: "学习 Specrails，一次讲透一个概念。",
    transcript: "文字稿",
    intro: "通过简短视频了解 Desktop 和 Companion 演示。",
    episode: "第", play: "播放本集",
    fullscreen: "全屏", close: "关闭播放器", comingSoon: "即将推出", moreEpisodes: "更多剧集", playerTitle: "视频播放器",
    upNext: "接下来", watchNext: "观看下一集", replay: "重播", cancel: "取消", allEpisodes: "全部剧集",
    startsIn: "{n} 秒后开始", prevEpisode: "上一集", nextEpisode: "下一集",
    videos: localizedEpisodes("zh"),
  },
  ja: {
    nav: "学ぶ", seoTitle: "Specrails を学ぶ — 短いエピソードで、ひとつずつ",
    eyebrow: "学ぶ · 動画シリーズ", title: "Specrails を、ひとつずつ学ぶ。",
    transcript: "書き起こし",
    intro: "Desktop と Companion のデモを短い動画で紹介します。",
    episode: "第", play: "エピソードを再生",
    fullscreen: "全画面", close: "プレーヤーを閉じる", comingSoon: "近日公開", moreEpisodes: "ほかのエピソード", playerTitle: "動画プレーヤー",
    upNext: "次はこちら", watchNext: "次を見る", replay: "もう一度見る", cancel: "キャンセル", allEpisodes: "すべてのエピソード",
    startsIn: "{n}秒後に開始", prevEpisode: "前のエピソード", nextEpisode: "次のエピソード",
    videos: localizedEpisodes("ja"),
  },
};

/** "Episode 0" / "第 0 集" / "第0話" depending on the language. */
export function episodeLabel(languageId: LanguageId, copy: VideosCopy, n: number): string {
  if (languageId === "zh") return `第 ${n} 集`;
  if (languageId === "ja") return `第${n}話`;
  return `${copy.episode} ${n}`;
}
