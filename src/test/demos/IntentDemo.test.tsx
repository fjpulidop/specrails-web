import { act, fireEvent, render, screen, within } from "@testing-library/react";
import IntentDemo from "@/components/demos/IntentDemo";

const FIRST = "Add Google sign-in and a dark mode that follows the system.";

/** Advance fake time in small steps so effects re-arm their timers between ticks. */
function advance(ms: number, step = 50) {
  for (let t = 0; t < ms; t += step) {
    act(() => {
      vi.advanceTimersByTime(step);
    });
  }
}

/** Sends the suggested first message and waits for the Intent card. */
function openIntentCard() {
  fireEvent.click(screen.getByRole("button", { name: new RegExp(FIRST.replace(/[.]/g, "\\.")) }));
  advance(1600);
}

/** Replies with a reading and waits for the agent's settled intent card. */
function agree(reading: RegExp = /What I understood/) {
  fireEvent.click(screen.getByRole("button", { name: reading }));
  advance(800);
}

/** Agrees the first reading, chooses Explore and starts the Intent session. */
function startExploring() {
  openIntentCard();
  agree();
  fireEvent.click(screen.getByRole("button", { name: /^Explore/ }));
  fireEvent.click(screen.getByRole("button", { name: /Start exploring/ }));
}

const strip = () => screen.getByRole("region", { name: "Live runs" });

describe("IntentDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the mission window idle, with a labelled root and a real composer", () => {
    render(<IntentDemo />);
    expect(screen.getByRole("group", { name: /interactive demo/i })).toBeInTheDocument();
    expect(screen.getByText("Google sign-in + system theme")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("What's the mission?")).toBeInTheDocument();
    expect(screen.getByText("What should ship next in my-saas-app?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    expect(screen.queryByRole("region", { name: "Live runs" })).not.toBeInTheDocument();
  });

  it("sends the first message, thinks, and proposes an Intent card with two readings", () => {
    render(<IntentDemo />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(FIRST.replace(/[.]/g, "\\.")) }));

    const log = screen.getByRole("log", { name: "Mission conversation" });
    expect(within(log).getByText(FIRST)).toBeInTheDocument();
    expect(screen.getByText("Thinking…")).toBeInTheDocument();

    advance(1600);
    expect(screen.getByText("Before building, let’s agree on what this means.")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Intent" })).toBeInTheDocument();
    expect(screen.getByText("2 open")).toBeInTheDocument();
    expect(screen.getByText("Open questions · 2")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Reply, or @ to reference…")).toBeInTheDocument();
    expect(screen.getByText("Problem")).toBeInTheDocument();
    expect(screen.getByText("Outcome sought")).toBeInTheDocument();
    expect(screen.getByText("How we will know")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /What I understood/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /It could also mean/ })).toBeInTheDocument();
    expect(screen.getByText("Which is it?")).toBeInTheDocument();
    expect(screen.queryByText("Thinking…")).not.toBeInTheDocument();
  });

  it("Explore opens the entry card in place; Cancel brings the two paths back", () => {
    render(<IntentDemo />);
    openIntentCard();
    // A reading is a reply: it goes as the user's turn and the agent settles the intent in a new card.
    fireEvent.click(screen.getByRole("button", { name: /What I understood/ }));
    const log = screen.getByRole("log", { name: "Mission conversation" });
    expect(within(log).getAllByText(/Add Google next to email sign-in/).length).toBeGreaterThan(1);
    expect(screen.getByText("Thinking…")).toBeInTheDocument();
    expect(screen.queryByText("Agreed")).not.toBeInTheDocument();
    advance(800);
    expect(screen.getAllByRole("region", { name: "Intent" })).toHaveLength(2);
    // The earlier card stays as it was, no longer answerable.
    expect(screen.queryByRole("button", { name: /What I understood/ })).not.toBeInTheDocument();
    expect(screen.getByText("Agreed")).toBeInTheDocument();
    expect(screen.getByText(/Reading confirmed:/)).toBeInTheDocument();
    expect(screen.getByText("How do you want to continue?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Explore/ }));
    const entry = screen.getByRole("group", { name: "Explore with the agent" });
    expect(within(entry).getByText(/separate copy of the project on its own Intent branch/)).toBeInTheDocument();
    expect(within(entry).getByText("The agent works with Claude and writes only in the Intent's copy.")).toBeInTheDocument();
    // One primary at a time: Delegate steps aside while the entry card is open.
    expect(screen.queryByRole("button", { name: /^Delegate/ })).not.toBeInTheDocument();
    // Nothing starts until the person confirms.
    expect(screen.queryByRole("region", { name: "Live runs" })).not.toBeInTheDocument();

    fireEvent.click(within(entry).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("group", { name: "Explore with the agent" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Explore/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Delegate/ })).toBeEnabled();
  });

  it("starting the Intent opens the code pane and the session bar, and files change live", () => {
    render(<IntentDemo />);
    startExploring();

    // The mission is in Intent: the card says so, the header and the composer too.
    expect(screen.getByText("This mission is exploring on its Intent branch. Continue in the run strip.")).toBeInTheDocument();
    expect(screen.getByText("In Intent")).toBeInTheDocument();
    expect(screen.getByText("Entered Intent")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Tell the agent what to build on this branch…")).toBeInTheDocument();

    const code = screen.getByRole("region", { name: "Code" });
    expect(within(code).getByText("0 AI-touched files")).toBeInTheDocument();

    expect(within(strip()).getByText("Exploring · 0 files")).toBeInTheDocument();
    expect(within(strip()).getByText("Intent")).toBeInTheDocument();
    expect(within(strip()).getByRole("button", { name: "Pause Intent" })).toBeInTheDocument();
    expect(within(strip()).getByRole("button", { name: "Hand off" })).toBeInTheDocument();

    advance(2800);
    expect(within(strip()).getByText("Exploring · 19 files")).toBeInTheDocument();
    expect(within(code).getByText("19 AI-touched files")).toBeInTheDocument();
    expect(within(code).getByRole("button", { name: /src\/theme\/system\.ts/ })).toBeInTheDocument();

    advance(4600);
    expect(within(strip()).getByText("Exploring · 67 files")).toBeInTheDocument();
    expect(within(code).getByText("67 AI-touched files")).toBeInTheDocument();
    expect(within(code).getByText("+57 more")).toBeInTheDocument();
    expect(screen.getByText("24 passed")).toBeInTheDocument();
    expect(screen.getByText(/Both parts are on the Intent branch/)).toBeInTheDocument();
  });

  it("pauses and resumes the Intent from the session bar", () => {
    render(<IntentDemo />);
    startExploring();
    advance(2800);

    fireEvent.click(within(strip()).getByRole("button", { name: "Pause Intent" }));
    expect(within(strip()).getByText("Intent paused · 19 files")).toBeInTheDocument();
    expect(within(strip()).getByRole("button", { name: "Resume Intent" })).toBeInTheDocument();
    expect(screen.getByText("Paused Intent")).toBeInTheDocument();
    expect(within(strip()).queryByRole("button", { name: "Pause Intent" })).not.toBeInTheDocument();

    // Nothing changes while paused.
    advance(3000);
    expect(within(strip()).getByText("Intent paused · 19 files")).toBeInTheDocument();

    fireEvent.click(within(strip()).getByRole("button", { name: "Resume Intent" }));
    expect(within(strip()).getByText("Exploring · 19 files")).toBeInTheDocument();
    expect(screen.getByText("Resumed Intent")).toBeInTheDocument();
    advance(1000);
    expect(within(strip()).getByText("Exploring · 28 files")).toBeInTheDocument();
  });

  it("the chevron opens the Intent's panel: branch, changes and cost so far", () => {
    render(<IntentDemo />);
    startExploring();
    advance(7400);

    const toggle = within(strip()).getByRole("button", { name: /Show details/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(within(strip()).getByRole("button", { name: /Hide details/ })).toHaveAttribute("aria-expanded", "true");

    expect(within(strip()).getByText("Branch")).toBeInTheDocument();
    expect(within(strip()).getByText("intent/google-sign-in")).toBeInTheDocument();
    expect(within(strip()).getByRole("button", { name: "View changes · 67 files, +1482 −213" })).toBeInTheDocument();
    expect(within(strip()).getByText("Cost so far")).toBeInTheDocument();
    expect(within(strip()).getByText("$6.34*")).toBeInTheDocument();
    expect(
      within(strip()).getByText("* 21 turns have no provider-reported cost and are not included"),
    ).toBeInTheDocument();

    fireEvent.click(within(strip()).getByRole("button", { name: "Pause Intent" }));
    expect(
      within(strip()).getByText("Paused. Your changes and the spec are kept; resume whenever you like."),
    ).toBeInTheDocument();
  });

  it("closes and reopens the code pane, and previews a chosen file", () => {
    render(<IntentDemo />);
    startExploring();
    advance(7400);

    const code = screen.getByRole("region", { name: "Code" });
    fireEvent.click(within(code).getByRole("button", { name: /src\/auth\/google\.ts/ }));
    expect(within(code).getByRole("button", { name: /src\/auth\/google\.ts/ })).toHaveAttribute("aria-current", "true");
    expect(within(code).getByLabelText("Changes in src/auth/google.ts")).toBeInTheDocument();

    fireEvent.click(within(code).getByRole("button", { name: "Close code" }));
    expect(screen.queryByRole("region", { name: "Code" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Files" })).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(screen.getByRole("button", { name: "Files" }));
    expect(screen.getByRole("region", { name: "Code" })).toBeInTheDocument();
  });

  it("hands off: the launch panel, Not yet, then Launch runs the rail into a reviewed PR", () => {
    render(<IntentDemo />);
    startExploring();
    advance(7400);

    fireEvent.click(within(strip()).getByRole("button", { name: "Hand off" }));
    expect(within(strip()).getByText("Ready to turn into a PR")).toBeInTheDocument();
    const handOff = within(strip()).getByRole("group", { name: "Turn this Intent into a reviewed PR" });
    expect(
      within(handOff).getByText("Rail 1 will turn your 67 changed files into a reviewed PR. If it fails, your work is safe."),
    ).toBeInTheDocument();
    expect(within(handOff).getByText("· $6.34* so far")).toBeInTheDocument();
    expect(within(handOff).getByText("* 21 turns have no provider-reported cost and are not included")).toBeInTheDocument();
    expect(within(handOff).getByText("Not enough history yet")).toBeInTheDocument();

    // Change how: what goes to the rail, verification in CI, rail / model / effort.
    const how = within(handOff).getByRole("button", { name: "Change how" });
    expect(how).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(how);
    expect(how).toHaveAttribute("aria-expanded", "true");
    const ci = within(handOff).getByRole("checkbox", { name: /Leave verification to CI/ });
    expect(ci).not.toBeChecked();
    fireEvent.click(ci);
    expect(ci).toBeChecked();
    expect(within(handOff).getByText("Reasoning effort:")).toBeInTheDocument();

    // Not yet returns to the Intent.
    fireEvent.click(within(handOff).getByRole("button", { name: "Not yet" }));
    expect(within(strip()).getByText("Exploring · 67 files")).toBeInTheDocument();

    fireEvent.click(within(strip()).getByRole("button", { name: "Hand off" }));
    fireEvent.click(within(strip()).getByRole("button", { name: "Launch" }));
    expect(within(strip()).getByText("Handing off to Rail 1…")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Code" })).not.toBeInTheDocument();

    advance(1000);
    // The history says what happened; the run's card lives in the strip's panel.
    expect(screen.getByText("Left Intent")).toBeInTheDocument();
    expect(screen.getByText("handed off to a rail")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Implementation card · Rail 1 #142" })).not.toBeInTheDocument();
    expect(within(strip()).getByText("Writing the spec from your changes")).toBeInTheDocument();
    expect(within(strip()).getByText("Rail 1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Launched on Rail 1/ }));
    const run = screen.getByRole("region", { name: "Implementation card · Rail 1 #142" });
    expect(within(run).getByText("Turning your Intent into a reviewed PR")).toBeInTheDocument();
    expect(within(run).getByText("Writing the spec from your changes")).toBeInTheDocument();
    expect(within(run).getByText("Intent hand-off")).toBeInTheDocument();
    expect(within(run).getByText("Running")).toBeInTheDocument();

    advance(1100);
    expect(within(run).getByText("Verifying your changes")).toBeInTheDocument();

    advance(4400);
    const card = () => screen.getByRole("region", { name: "Implementation card · Rail 1 #142" });
    expect(within(card()).getByText("Your Intent is now a reviewed PR")).toBeInTheDocument();
    expect(within(strip()).getByText("Ready for your review")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ready for review on Rail 1/ })).toBeInTheDocument();

    // Review opens the plain-language review packet; Back returns to the mission.
    fireEvent.click(within(card()).getByRole("button", { name: "Review" }));
    const packet = screen.getByRole("region", { name: "Your change is ready for review" });
    expect(within(packet).getByText("What you asked for")).toBeInTheDocument();
    expect(within(packet).getByText("How it was checked")).toBeInTheDocument();
    expect(within(packet).getByText("67 files changed (+1482 / −213 lines)")).toBeInTheDocument();
    fireEvent.click(within(packet).getByRole("button", { name: "Back to the board" }));
    expect(screen.queryByRole("region", { name: "Your change is ready for review" })).not.toBeInTheDocument();

    // Folded, the strip keeps Create PR one click away: it opens the card to confirm there.
    fireEvent.click(within(strip()).getByRole("button", { name: "Create PR" }));
    fireEvent.click(within(card()).getByRole("button", { name: "Create PR" }));
    expect(within(card()).getByText("#58")).toBeInTheDocument();
    expect(within(card()).getByRole("button", { name: "Publish" })).toBeInTheDocument();
    expect(within(strip()).getByText("Draft PR ready to publish")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /In review: PR #58/ })).toBeInTheDocument();

    // The closing card tells the Intent's story in the conversation.
    const closing = screen.getByRole("region", { name: "Ready for review" });
    expect(within(closing).getByText("Pull request #58")).toBeInTheDocument();
    expect(within(closing).getByText("Spec #142 rewritten from what you built")).toBeInTheDocument();
  });

  it("answers the open questions in place and sends them together", () => {
    render(<IntentDemo />);
    openIntentCard();
    expect(screen.getByText("Answer here; send all your answers together.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Send .*answer/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Does a first Google sign-in create the account\?/ }));
    const first = screen.getByPlaceholderText("Your answer…");
    fireEvent.change(first, { target: { value: "Yes, straight away" } });
    // Enter keeps the answer and moves on to the next open question.
    fireEvent.keyDown(first, { key: "Enter" });
    expect(screen.getByText("Answered")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send answer" })).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Your answer…"), { target: { value: "Live" } });
    fireEvent.keyDown(screen.getByPlaceholderText("Your answer…"), { key: "Enter" });

    fireEvent.click(screen.getByRole("button", { name: "Send 2 answers" }));
    const log = screen.getByRole("log", { name: "Mission conversation" });
    expect(within(log).getByText(/Does a first Google sign-in create the account\? — Yes, straight away/)).toBeInTheDocument();
    advance(800);
    expect(screen.getByText("Agreed")).toBeInTheDocument();
    expect(screen.getByText("Yes, straight away")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Explore/ })).toBeEnabled();
  });

  it("View changes opens the Intent changes dialog", () => {
    render(<IntentDemo />);
    startExploring();
    advance(7400);
    fireEvent.click(within(strip()).getByRole("button", { name: /Show details/ }));
    fireEvent.click(within(strip()).getByRole("button", { name: "View changes · 67 files, +1482 −213" }));

    const dialog = screen.getByRole("dialog", { name: "Intent changes" });
    expect(within(dialog).getByText("Branch intent/google-sign-in compared with where it started")).toBeInTheDocument();
    expect(within(dialog).getByText("src/auth/google.ts")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Intent changes" })).not.toBeInTheDocument();
  });

  it("delegates straight from the card", () => {
    render(<IntentDemo />);
    openIntentCard();
    agree(/It could also mean/);
    fireEvent.click(screen.getByRole("button", { name: /^Delegate/ }));

    // Delegate is a reply; the paths wait for the agent, then leave with its draft.
    expect(screen.queryByRole("region", { name: "Live runs" })).not.toBeInTheDocument();
    expect(screen.getByText("Write the spec from this intent for me to review.")).toBeInTheDocument();
    expect(screen.getByText("Updating draft…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Explore/ })).toBeDisabled();
    expect(screen.getByText("You can choose once the agent finishes this reply.")).toBeInTheDocument();

    advance(1100);
    const spec = screen.getByRole("region", { name: "Spec draft" });
    expect(within(spec).getByText("Acceptance criteria ·")).toBeInTheDocument();
    expect(within(spec).getAllByRole("listitem")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: /^Explore/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Delegate/ })).not.toBeInTheDocument();

    fireEvent.click(within(spec).getByRole("button", { name: "Create" }));
    expect(screen.getByText("Spec #142 created")).toBeInTheDocument();
    expect(screen.getByText("Assign spec #142 to a rail?")).toBeInTheDocument();

    // Assign opens the rail launch card for the new spec; Play launches it.
    fireEvent.click(screen.getByRole("button", { name: "Assign" }));
    const launch = screen.getByRole("region", { name: "Rail launch" });
    expect(within(launch).getByText("Ready")).toBeInTheDocument();
    expect(within(launch).getByText("Adjust anything, then press Play to launch under your own authority.")).toBeInTheDocument();
    fireEvent.click(within(launch).getByRole("button", { name: "Play" }));
    expect(screen.getByText(/Launched → Rail 1/)).toBeInTheDocument();
  });

  it("starts the flow from the composer too", () => {
    render(<IntentDemo />);
    const input = screen.getByLabelText("Message to the agent");
    fireEvent.change(input, { target: { value: "Let people sign in with Google" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByText("Let people sign in with Google")).toBeInTheDocument();
    advance(1600);
    expect(screen.getByRole("region", { name: "Intent" })).toBeInTheDocument();
  });

  it("answers a comment typed in the composer at any stage", () => {
    render(<IntentDemo />);
    openIntentCard();

    const input = screen.getByLabelText("Message to the agent") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Also keep the session for 30 days" } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);

    expect(screen.getByText("Also keep the session for 30 days")).toBeInTheDocument();
    expect(input.value).toBe("");
    expect(screen.getByText("Thinking…")).toBeInTheDocument();

    advance(1200);
    expect(screen.queryByText("Thinking…")).not.toBeInTheDocument();
    expect(screen.getByText(/folded that into the intent/)).toBeInTheDocument();
    // The card is still answerable after the comment.
    expect(screen.getByRole("button", { name: /What I understood/ })).toBeEnabled();
  });

  it("ignores empty messages", () => {
    render(<IntentDemo />);
    const input = screen.getByLabelText("Message to the agent");
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);
    advance(2000);
    expect(screen.queryByRole("region", { name: "Intent" })).not.toBeInTheDocument();
  });
});
