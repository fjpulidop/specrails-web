import { describe, expect, it } from "vitest";
import { EPISODES } from "@/films/episodes";
import { timeline, type Act } from "@/films/script";
import { LANGUAGE_IDS } from "@/lib/i18n";
import { VIDEO_IDS, VIDEOS, VIDEOS_COPY } from "@/lib/videos-copy";

const scores = Object.keys(import.meta.glob("/public/scores/*.m4a"));
const clockTime = (seconds: number) => `${Math.floor(Math.round(seconds) / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;

it("plays every episode on a scene of the app", () => {
  expect(VIDEOS.map(({ id }) => id)).toEqual([...VIDEO_IDS]);
});

describe.each(VIDEOS)("episode $episode", ({ id, episode, duration, scene, since }) => {
  it("has every word its script names, in every language, and none to spare", async () => {
    const { film, texts } = await EPISODES[id]();
    const named = new Set(["title", "about", "close"]);
    for (const beat of film.beats) {
      if (beat.say) named.add(beat.say);
      for (const act of beat.acts ?? []) {
        if (act.do === "write") named.add(act.text);
        if (act.do === "mark" && act.note) named.add(act.note);
      }
    }
    for (const language of LANGUAGE_IDS) {
      const text = texts[language];
      expect(Object.keys(text).sort(), language).toEqual([...named].sort());
      for (const [name, line] of Object.entries(text)) {
        expect(line.trim(), `${language} ${name}`).toBe(line);
        expect(line.length, `${language} ${name}`).toBeGreaterThan(0);
        expect(line.split("\n").length, `${language} ${name}`).toBe(texts.en[name].split("\n").length);
      }
    }
  });
  it("fits its score, and its beats go forward in time", async () => {
    const { film, texts } = await EPISODES[id]();
    expect(film).toMatchObject({ id, episode });
    const line = timeline(film, texts);
    expect(line.spare).toBeGreaterThan(0);
    expect(scores).toContain(`/public${film.music!.src}`);
    let day = film.from.slice(0, 10);
    let last = film.from;
    for (const { time } of film.beats) {
      if (!time) continue;
      if (time.includes("T")) day = time.slice(0, 10);
      const now = time.includes("T") ? time : `${day}T${time}`;
      expect(now >= last, `${now} after ${last}`).toBe(true);
      last = now;
    }
    const shows = film.view === "both" || film.beats.some((beat) => beat.acts?.some((act) => act.do === "show" && act.view === "both"));
    const touchesPhone = film.beats.some((beat) => beat.acts?.some((act: Act) => "on" in act && act.on === "phone"));
    if (touchesPhone) expect(shows).toBe(true);
  });
  it("is announced in Learn as it is", async () => {
    const { film, texts } = await EPISODES[id]();
    expect(duration).toBe(clockTime(timeline(film, texts).length));
    expect({ scene, since }).toEqual({ scene: film.scene, since: film.since });
    for (const language of LANGUAGE_IDS) expect(VIDEOS_COPY[language].videos[id]).toEqual({ title: texts[language].title, summary: texts[language].about });
  });
});
