import { ConnectedSimulation } from "@/components/demos/companion/useCompanionDemo";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CompanionPair } from "@/components/demos/companion/CompanionPair";
import { deriveMirror } from "@/components/demos/companion/mirror";
import {
  ANSWER_SCRIPTED,
  decided,
  INITIAL_STATE,
  makeReducer,
  momentOf,
  MOMENTS,
  SCRIPT,
  type DemoAction,
  type DemoState,
} from "@/components/demos/companion/model";
import { COMPANION_APP_COPY, COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { I18nProvider } from "@/lib/i18n";

const t = COMPANION_APP_COPY.en;
const demo = COMPANION_DEMO_COPY.en;
const TRIES = ["Decide a delivery", "Answer what needs you", "Steer a live mission", "Recover a stopped run"].map((title) => ({
  title,
  line: `${title}, in one tap.`,
}));

const reduce = makeReducer((key) => Array.from(t[key]).length);
function run(actions: DemoAction[], from: DemoState = INITIAL_STATE): DemoState {
  return actions.reduce(reduce, from);
}

function renderPair() {
  render(
    <ConnectedSimulation.Provider value><CompanionPair
      labels={{
        phone: demo.phoneLabel,
        desktop: demo.desktopLabel,
        fromPhone: demo.fromPhone,
        auto: demo.auto,
        manual: demo.manual,
        replay: demo.replay,
        hint: demo.tryIt,
        tryTitle: "Try it here",
      }}
      tries={TRIES}
    /></ConnectedSimulation.Provider>,
  );
  return {
    phone: within(screen.getByRole("group", { name: demo.phoneLabel })),
    desktop: within(screen.getByRole("group", { name: demo.desktopLabel })),
    trigger: (index: number) => screen.getByRole("button", { name: new RegExp(TRIES[index].title) }),
  };
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("Companion mirror state", () => {
  it("starts with everything still to decide", () => {
    const mirror = deriveMirror(INITIAL_STATE, t);
    expect(mirror).toMatchObject({ focus: null, delivery: "review", question: "waiting", answer: null, run: "failed", sent: null });
    expect(mirror.mission).toMatchObject({ state: "working", user: t.userAsk, fromPhone: false, agent: t.thinking, live: true });
    expect(Object.values(mirror.decided)).toEqual([false, false, false, false]);
  });

  it("follows each decision made on the phone", () => {
    const pr = deriveMirror(run([{ type: "push", screen: "review" }, { type: "confirmPr" }]), t);
    expect(pr).toMatchObject({ focus: "delivery", delivery: "draft", sent: { id: 1, moment: "delivery" } });

    const answered = deriveMirror(run([{ type: "root", screen: "inbox" }, { type: "answerDraft", text: t.answerB }, { type: "answer" }]), t);
    expect(answered).toMatchObject({ focus: "inbox", question: "running", answer: t.answerB, sent: { moment: "inbox" } });

    const resumed = deriveMirror(run([{ type: "push", screen: "run" }, { type: "continueRun" }]), t);
    expect(resumed).toMatchObject({ focus: "recover", run: "running", sent: { moment: "recover" } });
  });

  it("shows a steered message arriving, the reply being written and the mission turning ready", () => {
    let s = run([{ type: "jump", moment: "mission" }]);
    expect(s.mission.queued).toEqual({ key: "queuedText" });
    expect(deriveMirror(s, t).mission).toMatchObject({ user: t.userAsk, fromPhone: false });

    s = run([{ type: "steerNow" }], s);
    expect(deriveMirror(s, t)).toMatchObject({ sent: { moment: "mission" }, mission: { user: t.queuedText, fromPhone: true, live: true } });

    s = run([{ type: "startStream" }, { type: "streamTick" }, { type: "streamTick" }], s);
    const writing = deriveMirror(s, t).mission.agent;
    expect(writing.length).toBeGreaterThan(0);
    expect(t.replyB.startsWith(writing)).toBe(true);

    for (let i = 0; i < 60; i++) s = reduce(s, { type: "streamTick" });
    expect(deriveMirror(s, t).mission).toMatchObject({ state: "ready", agent: t.replyB, live: false });
  });

  it("shows a stopped mission as idle and a message typed by the visitor as theirs", () => {
    const s = run([{ type: "root", screen: "mission" }, { type: "stop" }, { type: "draft", text: "Ship it" }, { type: "send" }]);
    expect(deriveMirror(s, t).mission).toMatchObject({ user: "Ship it", fromPhone: true, state: "working" });
    expect(deriveMirror(run([{ type: "stop" }]), t).mission).toMatchObject({ state: "idle", agent: t.agentDone });
  });

  it("numbers every decision so each one travels once", () => {
    const s = run([{ type: "confirmPr" }, { type: "answerDraft", text: ANSWER_SCRIPTED }, { type: "answer" }, { type: "continueRun" }]);
    expect(s.sent).toEqual({ id: 3, moment: "recover" });
  });
});

describe("Companion moments", () => {
  it("maps phone screens to moments", () => {
    expect(MOMENTS).toEqual(["delivery", "inbox", "mission", "recover"]);
    expect(momentOf("review")).toBe("delivery");
    expect(momentOf("inbox")).toBe("inbox");
    expect(momentOf("mission")).toBe("mission");
    expect(momentOf("jobs")).toBe("recover");
    expect(momentOf("run")).toBe("recover");
    expect(momentOf("home")).toBeNull();
    expect(momentOf("board")).toBeNull();
  });

  it("a trigger puts a decision already made back, so it can be made again", () => {
    const done = run([{ type: "confirmPr" }, { type: "answerDraft", text: ANSWER_SCRIPTED }, { type: "answer" }, { type: "continueRun" }]);
    for (const moment of ["delivery", "inbox", "recover"] as const) {
      expect(decided(done, moment), moment).toBe(true);
      const again = run([{ type: "jump", moment }], done);
      expect(decided(again, moment), moment).toBe(false);
      expect(momentOf(again.history[again.index]), moment).toBe(moment);
    }
  });

  it("the tour answers the agent's question between the pull request and the mission", () => {
    const kinds = SCRIPT.map((step) => step.action);
    const confirm = kinds.findIndex((a) => a.type === "confirmPr");
    const answer = kinds.findIndex((a) => a.type === "answer");
    const mission = kinds.findIndex((a) => a.type === "root" && a.screen === "mission");
    expect(confirm).toBeLessThan(answer);
    expect(answer).toBeLessThan(mission);
    const end = run(kinds);
    expect(MOMENTS.filter((moment) => decided(end, moment))).toEqual(["delivery", "inbox", "mission", "recover"]);
  });
});

describe("CompanionPair", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the phone and Desktop in the same state, with four triggers", () => {
    const { phone, desktop, trigger } = renderPair();
    expect(phone.getByText("Need you: 2")).toBeInTheDocument();
    expect(desktop.getByText("Ready for review")).toBeInTheDocument();
    expect(desktop.getByText("Waiting for your answer")).toBeInTheDocument();
    expect(desktop.getByText(t.userAsk)).toBeInTheDocument();
    expect(desktop.getByText("Failed")).toBeInTheDocument();
    for (let i = 0; i < 4; i++) expect(trigger(i)).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: demo.replay })).toBeInTheDocument();
  });

  it("creating the pull request on the phone turns Desktop's strip into a draft PR", () => {
    const { phone, desktop, trigger } = renderPair();
    fireEvent.click(trigger(0));
    fireEvent.click(phone.getByRole("button", { name: t.createPr }));
    fireEvent.click(within(phone.getByRole("dialog", { name: t.confirmPrTitle })).getByRole("button", { name: t.confirmYes }));
    expect(desktop.getByText("Draft PR")).toBeInTheDocument();
    expect(desktop.getByText("Publish")).toBeInTheDocument();
    expect(desktop.queryByText("Create PR")).toBeNull();
    expect(desktop.getAllByText(demo.fromPhone)).toHaveLength(1);
  });

  it("answering the agent on the phone clears the hold on Desktop", () => {
    const { phone, desktop, trigger } = renderPair();
    fireEvent.click(trigger(1));
    expect(trigger(1)).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(phone.getByRole("button", { name: t.answer }));
    const sheet = within(phone.getByRole("dialog", { name: "Add dark mode toggle · #12" }));
    expect(sheet.getByText(t.questionText)).toBeInTheDocument();
    // The app's answer sheet: the person's own words, then Send.
    expect(sheet.getByRole("button", { name: t.sendAnswer })).toBeDisabled();
    fireEvent.change(sheet.getByRole("textbox", { name: t.yourAnswer }), { target: { value: t.answerA } });
    fireEvent.click(sheet.getByRole("button", { name: t.sendAnswer }));

    expect(desktop.queryByText("Waiting for your answer")).toBeNull();
    expect(desktop.getByText("Running")).toBeInTheDocument();
    expect(desktop.getByText(t.answerA)).toBeInTheDocument();
    expect(phone.getByRole("status")).toHaveTextContent(t.answerSent);
    expect(phone.queryByRole("button", { name: t.answer })).toBeNull();
  });

  it("clears the inbox once nothing needs you", () => {
    const { phone, trigger } = renderPair();
    fireEvent.click(trigger(1));
    fireEvent.click(phone.getByRole("button", { name: t.answer }));
    fireEvent.change(phone.getByRole("textbox", { name: t.yourAnswer }), { target: { value: t.answerB } });
    fireEvent.click(phone.getByRole("button", { name: t.sendAnswer }));
    fireEvent.click(phone.getByRole("button", { name: t.createDraftPr }));
    // The inbox's one-tap action asks in its own words and reports with a toast.
    const confirm = within(phone.getByRole("dialog", { name: t.draftPrTitle }));
    expect(confirm.getByText(t.draftPrBody)).toBeInTheDocument();
    fireEvent.click(confirm.getByRole("button", { name: t.confirmYes }));
    expect(phone.getByRole("status")).toHaveTextContent(t.prCreated);
    expect(phone.getByText(t.allClear)).toBeInTheDocument();
  });

  it("steering the mission on the phone shows the message arriving on Desktop", () => {
    const { phone, desktop, trigger } = renderPair();
    fireEvent.click(trigger(2));
    expect(phone.getByText(t.queued)).toBeInTheDocument();
    expect(desktop.queryByText(t.queuedText)).toBeNull();
    // A tap on the waiting bubble offers edit, steer now or remove.
    fireEvent.click(phone.getByRole("button", { name: t.queuedText }));
    fireEvent.click(within(phone.getByRole("dialog", { name: t.queued })).getByRole("button", { name: t.steerNow }));
    expect(desktop.getByText(t.queuedText)).toBeInTheDocument();
    advance(1200);
    advance(2500);
    expect(desktop.getByText(t.replyB)).toBeInTheDocument();
    expect(desktop.getByText("Ready for review", { selector: "[data-moment='mission'] *" })).toBeInTheDocument();
  });

  it("continuing a failed run on the phone restarts it on Desktop, and Replay resets both", () => {
    const { phone, desktop, trigger } = renderPair();
    fireEvent.click(trigger(3));
    fireEvent.click(phone.getByRole("button", { name: t.continue }));
    expect(desktop.queryByText("Failed")).toBeNull();
    expect(desktop.getAllByText("Running").length).toBeGreaterThan(0);
    expect(desktop.getByText(demo.fromPhone)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: demo.replay }));
    expect(desktop.getByText("Failed")).toBeInTheDocument();
    expect(desktop.queryByText(demo.fromPhone)).toBeNull();
    expect(phone.getByText(t.homeTitle)).toBeInTheDocument();
  });

  it("speaks the site language on both devices, with Desktop's own strings", async () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <ConnectedSimulation.Provider value><CompanionPair
          labels={{
            phone: COMPANION_DEMO_COPY.es.phoneLabel,
            desktop: COMPANION_DEMO_COPY.es.desktopLabel,
            fromPhone: COMPANION_DEMO_COPY.es.fromPhone,
            auto: "a",
            manual: "m",
            replay: "r",
            hint: "h",
            tryTitle: "Pruébalo aquí",
          }}
          tries={TRIES}
        /></ConnectedSimulation.Provider>
      </I18nProvider>,
    );
    vi.useRealTimers();
    const desktop = within(screen.getByRole("group", { name: COMPANION_DEMO_COPY.es.desktopLabel }));
    expect(await desktop.findByText("Listo para revisión")).toBeInTheDocument();
    expect(desktop.getByText("Crear PR")).toBeInTheDocument();
    expect(desktop.getByText("Espera tu respuesta")).toBeInTheDocument();
    expect(desktop.getByText("Fallido")).toBeInTheDocument();
    expect(desktop.getByText("Continuar")).toBeInTheDocument();
    const phone = within(screen.getByRole("group", { name: COMPANION_DEMO_COPY.es.phoneLabel }));
    expect(phone.getByText("Te necesitan: 2")).toBeInTheDocument();
    window.localStorage.removeItem("specrails-web:language");
  });

  it("with reduced motion nothing autoplays or animates, and decisions still land on Desktop", () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...original(query),
      matches: query.includes("prefers-reduced-motion"),
    })) as typeof window.matchMedia;
    const animate = vi.fn(() => ({ cancel: () => undefined }));
    const proto = Element.prototype as unknown as { animate?: unknown };
    const hadAnimate = "animate" in proto;
    const previous = proto.animate;
    proto.animate = animate;
    try {
      const { phone, desktop, trigger } = renderPair();
      expect(screen.getByText(demo.manual)).toBeInTheDocument();
      advance(20000);
      expect(phone.getByText(t.homeTitle)).toBeInTheDocument();
      fireEvent.click(trigger(3));
      fireEvent.click(phone.getByRole("button", { name: t.continue }));
      expect(desktop.getByText(demo.fromPhone)).toBeInTheDocument();
      expect(animate).not.toHaveBeenCalled();
    } finally {
      window.matchMedia = original;
      if (hadAnimate) proto.animate = previous;
      else delete proto.animate;
    }
  });

  it("plays the link and the row flash when a decision travels (motion allowed)", () => {
    const animate = vi.fn(() => ({ cancel: () => undefined }));
    const proto = Element.prototype as unknown as { animate?: unknown };
    const hadAnimate = "animate" in proto;
    const previous = proto.animate;
    proto.animate = animate;
    try {
      const { phone, trigger } = renderPair();
      fireEvent.click(trigger(3));
      expect(animate).not.toHaveBeenCalled();
      fireEvent.click(phone.getByRole("button", { name: t.continue }));
      // The spark (both orientations) and the flash on the run's row.
      expect(animate).toHaveBeenCalledTimes(3);
      const frames = animate.mock.calls.flatMap((call) => (call as unknown as [Keyframe[]])[0]);
      for (const frame of frames) expect(Object.keys(frame).every((key) => ["transform", "opacity", "offset"].includes(key))).toBe(true);
    } finally {
      if (hadAnimate) proto.animate = previous;
      else delete proto.animate;
    }
  });
});
