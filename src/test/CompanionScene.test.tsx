import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CompanionScene from "@/components/demos/CompanionScene";
import { MOMENT_WALKS } from "@/components/demos/phone-walk";
import { I18nProvider } from "@/lib/i18n";

vi.mock("@/components/demos/phone-walk", async (original) => ({
  ...(await original<typeof import("@/components/demos/phone-walk")>()),
  walk: vi.fn(async () => true),
}));
const { walk } = await import("@/components/demos/phone-walk");

afterEach(cleanup);

const frame = (app: "Desktop" | "Companion") => screen.getByTitle(new RegExp(`^Specrails ${app}`)) as HTMLIFrameElement;
const ready = (from: HTMLIFrameElement) => act(async () => void window.dispatchEvent(new MessageEvent("message", { data: { type: "specrails-demo:ready" }, source: from.contentWindow })));

describe("CompanionScene", () => {
  it("opens the computer on the mission that waits, and takes the phone to it once both are there", async () => {
    render(<I18nProvider><CompanionScene /></I18nProvider>);
    const mission = new URL(frame("Desktop").src).searchParams.get("mission");
    expect(MOMENT_WALKS[1]).toContainEqual({ key: `menu-mission-${mission}` });
    await ready(frame("Desktop"));
    expect(walk).not.toHaveBeenCalled();
    await ready(frame("Companion"));
    expect(walk).toHaveBeenCalledTimes(1);
    expect(walk).toHaveBeenCalledWith(frame("Companion").contentWindow, MOMENT_WALKS[1], expect.anything());
  });
});
