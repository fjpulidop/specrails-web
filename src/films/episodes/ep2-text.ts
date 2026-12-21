import type { FilmText, FilmTexts } from "@/films/script";

const en: FilmText = {
  title: "From the idea to the Intent",
  about: "Before anything is built, the two of you agree on what it is.",
  close: "Ten minutes of talk.\nNot one line written blind.",
  ask: "Our support team copies the customer list by hand into spreadsheets every week. Can we let them export it?",
  comma: "Comma. It is what our spreadsheets expect.",
  idea: "Ana has an idea. She tells it the way she thinks it.",
  looks: "The agent builds nothing yet. First, it looks at the code.",
  intent: "And it writes an Intent: what is wrong today, and what will be true when it is done.",
  criteria: "The criteria say how you will know. Each one is something anybody can look at and answer yes or no.",
  accept: "The agent worded them, so they wait for Ana's word.",
  judgement: "No test can check the third one. That one is for her to judge.",
  all: "She agrees with the rest.",
  reader: "Then a fresh reader, who was not in the conversation, reads it all and asks what is still unclear.",
  answer: "Ana can answer, or leave it to the agent.",
  repositories: "It also says which repositories the work changes. The agent finds them; you can correct them.",
  save: "Nothing is missing. She saves it as a Spec.",
  second: "The reader takes one last look at what changed.",
  saved: "From here on, the agent cannot move the goal. Now it can be built.",
};

const es: FilmText = {
  title: "De la idea al Intent",
  about: "Antes de construir nada, os ponéis de acuerdo en qué es.",
  close: "Diez minutos hablando.\nNi una línea escrita a ciegas.",
  ask: "El equipo de soporte copia a mano la lista de clientes en hojas de cálculo cada semana. ¿Podemos dejar que la exporten?",
  comma: "Coma. Es lo que esperan nuestras hojas de cálculo.",
  idea: "Ana tiene una idea. La cuenta tal como la piensa.",
  looks: "El agente no construye nada todavía. Primero mira el código.",
  intent: "Y escribe un Intent: qué falla hoy y qué será verdad cuando esté hecho.",
  criteria: "Los criterios dicen cómo lo sabrás. Cada uno es algo que cualquiera puede mirar y contestar sí o no.",
  accept: "Los redactó el agente, así que esperan la palabra de Ana.",
  judgement: "El tercero no lo puede comprobar ninguna prueba. Ese lo juzga ella.",
  all: "Con los demás está de acuerdo.",
  reader: "Después, un lector nuevo, que no estuvo en la conversación, lo lee todo y pregunta lo que no queda claro.",
  answer: "Ana puede responder, o dejárselo al agente.",
  repositories: "También dice qué repositorios cambia el trabajo. Los encuentra el agente; tú los puedes corregir.",
  save: "No falta nada. Lo guarda como Spec.",
  second: "El lector echa un último vistazo a lo que ha cambiado.",
  saved: "Desde aquí, el agente no puede mover la meta. Ya se puede construir.",
};

export const texts = { en, es } as FilmTexts;
