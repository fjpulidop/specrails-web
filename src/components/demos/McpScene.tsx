import { useCallback, useEffect, useState } from "react";
import { AgentTerminal, type AgentSession } from "@/components/demos/AgentTerminal";
import { DesktopFrame, STAGE_HEIGHT, useDesktopDemo } from "@/components/demos/DesktopFrame";
import { DEMO_COPY } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";
import { TERMINAL_COPY } from "@/lib/terminal-copy";
import { cn } from "@/lib/utils";

/*
 * Two windows on a desk: the app, and the terminal of a coding agent that works
 * in it through MCP. Whichever the visitor uses comes to the front; the other
 * keeps an edge in sight to come back to. On a narrow stage they stack.
 */
const EMPTY: AgentSession = { project: "my-saas-app", lines: [], busy: false, suggestions: [] };

export default function McpScene() {
  const { languageId } = useI18n();
  const [session, setSession] = useState<AgentSession>(EMPTY);
  const [front, setFront] = useState<"terminal" | "app">("terminal");
  const demo = useDesktopDemo("mcp", (message) => {
    if (message.type === "specrails-demo:session") setSession(message.session as AgentSession);
  });
  const { frame, ready, send } = demo;

  // A click inside the frame reaches the page only as its window losing the focus.
  useEffect(() => {
    const entered = () => {
      if (document.activeElement === frame.current) setFront("app");
    };
    window.addEventListener("blur", entered);
    return () => window.removeEventListener("blur", entered);
  }, [frame]);

  const prompt = useCallback((text: string) => send({ type: "specrails-demo:prompt", text }), [send]);
  const answer = useCallback((yes: boolean) => send({ type: "specrails-demo:answer", yes }), [send]);

  return (
    <div role="group" aria-label={TERMINAL_COPY[languageId].demo} className={cn("flex flex-col gap-3 md:relative md:block", STAGE_HEIGHT, "max-md:h-auto")}>
      <DesktopFrame
        demo={demo}
        title={DEMO_COPY[languageId].tabs.mcp.title}
        className={cn("h-[460px] md:absolute md:bottom-9 md:left-16 md:right-0 md:top-0 md:h-auto", front === "app" && "md:z-10")}
      />
      <div
        onPointerDown={() => setFront("terminal")}
        onFocus={() => setFront("terminal")}
        className={cn("md:absolute md:bottom-0 md:left-0 md:h-[62%] md:w-[44%]", !ready && "invisible opacity-0", "transition-opacity duration-300")}
      >
        <AgentTerminal session={session} onPrompt={prompt} onAnswer={answer} className="h-[340px] shadow-2xl shadow-black/40 md:h-full" />
      </div>
    </div>
  );
}
