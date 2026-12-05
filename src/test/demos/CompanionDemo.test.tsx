import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CompanionDemo } from "@/components/demos/CompanionDemo";

const LEAD = "Checkout across web and API";
const STEER = "Keep Apple Pay behind a feature flag.";

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function openLeadMission() {
  fireEvent.click(screen.getByRole("button", { name: new RegExp(LEAD) }));
}

/** Opens the lead mission, waits for the agent's question and answers it. */
function answerQuestion() {
  openLeadMission();
  advance(3300);
  fireEvent.click(screen.getByRole("button", { name: "Cards and Apple Pay" }));
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
}

describe("CompanionDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts on the missions list of the project, without autoplay", () => {
    render(<CompanionDemo />);
    expect(screen.getByRole("group", { name: "Interactive replica of Specrails Companion" })).toBeInTheDocument();
    expect(screen.getByText("What shall we work on?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Missions" })).toHaveAttribute("aria-current", "page");
    // Nothing moves until the visitor (or the in-view autoplay) starts it.
    advance(10000);
    expect(screen.queryByRole("button", { name: /Agent question/ })).not.toBeInTheDocument();
  });

  it("opens a mission and goes back to the list", () => {
    render(<CompanionDemo />);
    openLeadMission();
    expect(screen.getByText("Implement #16 across Storefront and Checkout API.")).toBeInTheDocument();
    expect(screen.getByText("claude · Sonnet · Working")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Stop mission and cancel queued messages" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All missions" }));
    expect(screen.getByText("What shall we work on?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Forward" })).toBeInTheDocument();
  });

  it("answering the agent's question resumes the run with live progress", () => {
    render(<CompanionDemo />);
    openLeadMission();
    advance(3300);

    expect(screen.getByText(/which payment methods should the first release support/)).toBeInTheDocument();
    expect(screen.getByText("claude · Sonnet · Ready for a message")).toBeInTheDocument();

    // Touching a choice puts it in the composer for review, as in the app.
    fireEvent.click(screen.getByRole("button", { name: "Cards and Apple Pay" }));
    const composer = screen.getByRole("textbox", { name: "Message the mission" });
    expect(composer).toHaveValue("Cards and Apple Pay");

    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(composer).toHaveValue("");
    expect(screen.getByLabelText("Message sent")).toBeInTheDocument();

    advance(1500);
    const card = screen.getByRole("article", { name: "Implementation" });
    // Delivery state plus one row per repository.
    expect(within(card).getAllByText("In progress")).toHaveLength(3);
    expect(within(card).getByText("Updating payment intents in Checkout API")).toBeInTheDocument();
    expect(screen.getByText("claude · Sonnet · Working")).toBeInTheDocument();
    expect(screen.getByLabelText("Follow-up")).toBeInTheDocument();
    // The answered options are no longer actionable.
    expect(screen.getByRole("button", { name: "Cards only" })).toBeDisabled();

    advance(2600);
    expect(within(card).getByText("Adding the Apple Pay button to Storefront")).toBeInTheDocument();
  });

  it("steering a running mission adds the message and an agent reply", () => {
    render(<CompanionDemo />);
    answerQuestion();
    advance(1500);

    fireEvent.change(screen.getByLabelText("Follow-up"), { target: { value: "steer" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Message the mission" }), {
      target: { value: STEER },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(screen.getByText("Pending steering")).toBeInTheDocument();

    advance(1300);
    expect(screen.queryByText("Pending steering")).not.toBeInTheDocument();
    expect(screen.getByText(STEER)).toBeInTheDocument();

    advance(1800);
    expect(screen.getByText(/The Apple Pay button now renders only when/)).toBeInTheDocument();
  });

  it("queues a follow-up for the next turn by default", () => {
    render(<CompanionDemo />);
    answerQuestion();
    advance(1500);

    fireEvent.change(screen.getByRole("textbox", { name: "Message the mission" }), {
      target: { value: "Add a changelog entry too." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Queue message" }));
    expect(screen.getByText("Queued for the next turn")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Steer now" })).toBeInTheDocument();
  });

  it("a notification leads to the question, and a ready review becomes a draft PR from the Inbox", () => {
    render(<CompanionDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Board" }));
    expect(screen.getByText("Rail Frontend")).toBeInTheDocument();
    advance(3300);

    fireEvent.click(screen.getByRole("button", { name: /Agent question/ }));
    fireEvent.click(screen.getByRole("button", { name: "Cards and Apple Pay" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    advance(1500);
    advance(2700);
    advance(2700);
    advance(2700);

    const card = screen.getByRole("article", { name: "Implementation" });
    expect(within(card).getAllByText("Ready for review").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /Review ready/ }));
    expect(screen.getByText("Inbox", { selector: "h3" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create draft PR" }));

    const dialog = screen.getByRole("alertdialog", { name: "Create a draft PR?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Create draft PR" }));
    expect(screen.getByText("Draft PR created")).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("reaches the pairing flow from Settings and pairs again", () => {
    render(<CompanionDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    fireEvent.click(screen.getByRole("button", { name: /Unpair this device/ }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Unpair" }));

    expect(screen.getByText("Your missions, within reach.", { exact: false })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Connect to Desktop/ }));
    fireEvent.click(screen.getByRole("button", { name: "Scan the QR shown by Specrails Desktop" }));
    expect(screen.getByText("Show this QR to Specrails Desktop")).toBeInTheDocument();

    advance(2700);
    expect(screen.getByText("Connecting to Specrails Desktop…")).toBeInTheDocument();
    advance(1500);
    expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute("aria-current", "page");
  });

  it("replays the tour from the start", () => {
    render(<CompanionDemo />);
    openLeadMission();
    fireEvent.click(screen.getByRole("button", { name: "Replay tour" }));
    expect(screen.getByText("What shall we work on?")).toBeInTheDocument();
  });
});
