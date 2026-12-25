import type { LanguageId } from "@/lib/i18n";

/** The words of the terminal beside the app in the MCP demo; what is said in it comes from the demo itself. */
export interface TerminalCopy {
  /** The whole demo, for a screen reader. */
  demo: string;
  log: string;
  input: string;
  suggestions: string;
  empty: string;
  placeholder: string;
  connected: string;
  working: string;
}

export const TERMINAL_COPY: Record<LanguageId, TerminalCopy> = {
  en: {
    demo: "Interactive demo: Claude Code drives Specrails through its MCP server",
    log: "Claude Code output",
    input: "Prompt for Claude Code",
    suggestions: "Try a prompt",
    empty: "Pick a prompt below, or type your own.",
    placeholder: "Ask Claude to use Specrails…",
    connected: "Connected",
    working: "Working…",
  },
  es: {
    demo: "Demo interactiva: Claude Code maneja Specrails a través de su servidor MCP",
    log: "Salida de Claude Code",
    input: "Prompt para Claude Code",
    suggestions: "Prueba un prompt",
    empty: "Elige un prompt de abajo o escribe el tuyo.",
    placeholder: "Pide a Claude que use Specrails…",
    connected: "Conectado",
    working: "Procesando…",
  },
  fr: {
    demo: "Démo interactive : Claude Code pilote Specrails via son serveur MCP",
    log: "Sortie de Claude Code",
    input: "Prompt pour Claude Code",
    suggestions: "Essayez un prompt",
    empty: "Choisissez un prompt ci-dessous ou écrivez le vôtre.",
    placeholder: "Demandez à Claude d’utiliser Specrails…",
    connected: "Connecté",
    working: "En cours…",
  },
  de: {
    demo: "Interaktive Demo: Claude Code steuert Specrails über dessen MCP-Server",
    log: "Ausgabe von Claude Code",
    input: "Prompt für Claude Code",
    suggestions: "Probier einen Prompt",
    empty: "Wähle unten einen Prompt oder schreib deinen eigenen.",
    placeholder: "Bitte Claude, Specrails zu nutzen …",
    connected: "Verbunden",
    working: "Läuft …",
  },
  pt: {
    demo: "Demo interativa: o Claude Code conduz o Specrails através do seu servidor MCP",
    log: "Saída do Claude Code",
    input: "Prompt para o Claude Code",
    suggestions: "Experimente um prompt",
    empty: "Escolha um prompt abaixo ou escreva o seu.",
    placeholder: "Peça ao Claude para usar o Specrails…",
    connected: "Ligado",
    working: "A processar…",
  },
  it: {
    demo: "Demo interattiva: Claude Code guida Specrails tramite il suo server MCP",
    log: "Output di Claude Code",
    input: "Prompt per Claude Code",
    suggestions: "Prova un prompt",
    empty: "Scegli un prompt qui sotto o scrivi il tuo.",
    placeholder: "Chiedi a Claude di usare Specrails…",
    connected: "Collegato",
    working: "In corso…",
  },
  zh: {
    demo: "交互式演示：Claude Code 通过 MCP 服务器操作 Specrails",
    log: "Claude Code 输出",
    input: "给 Claude Code 的提示词",
    suggestions: "试一个提示词",
    empty: "在下方选择一个提示词，或输入你自己的。",
    placeholder: "让 Claude 使用 Specrails…",
    connected: "已连接",
    working: "处理中…",
  },
  ja: {
    demo: "インタラクティブデモ: Claude Code が MCP サーバー経由で Specrails を操作します",
    log: "Claude Code の出力",
    input: "Claude Code へのプロンプト",
    suggestions: "プロンプトを試す",
    empty: "下のプロンプトを選ぶか、自分で入力してください。",
    placeholder: "Claude に Specrails を使うよう頼む…",
    connected: "接続済み",
    working: "処理中…",
  },
};
