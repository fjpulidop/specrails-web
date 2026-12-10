import { fireEvent, render, screen } from "@testing-library/react";
import { MissionComposer } from "@/components/demos/MissionComposer";
import { I18nProvider } from "@/lib/i18n";

describe("MissionComposer", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("shows the app's defaults in English", () => {
    render(<MissionComposer />);
    expect(screen.getByText("What's the mission?")).toBeInTheDocument();
    expect(screen.getAllByText("Autonomous").length).toBeGreaterThan(0);
    expect(screen.getByTitle("Delete and kill — irreversible")).toBeInTheDocument();
    expect(screen.getByTitle("Add context or action")).toBeInTheDocument();
    expect(screen.getByTitle("Claude Sonnet 5.5 Medium")).toBeInTheDocument();
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    expect(send).toHaveAttribute("title", "Send (Enter) · New line (Shift+Enter)");
    expect(screen.queryByText("Processes")).toBeNull();
  });

  it("renders the strings its caller passes as given", () => {
    render(
      <MissionComposer placeholder="Reply…" model="GPT-5.5" effort="High" project="acme-api" branch="feat/142-google-sign-in" dirty tier="edit">
        {""}
      </MissionComposer>,
    );
    expect(screen.getByText("Reply…")).toBeInTheDocument();
    expect(screen.getByTitle("GPT-5.5 High")).toBeInTheDocument();
    expect(screen.getByText("acme-api")).toBeInTheDocument();
    expect(screen.getByTitle("Branch")).toHaveTextContent("feat/142-google-sign-in");
    expect(screen.getByRole("img", { name: "Uncommitted changes" })).toBeInTheDocument();
    expect(screen.getByTitle("Create and edit (reversible)")).toBeInTheDocument();
  });

  it("adds Processes, Resources, context usage, Stop and Queue message to a running mission", () => {
    const onStop = vi.fn();
    const onSend = vi.fn();
    render(
      <MissionComposer contextUsage={0.36} streaming canSend onSend={onSend} onStop={onStop}>
        next step
      </MissionComposer>,
    );
    expect(screen.getByText("Processes")).toBeInTheDocument();
    expect(screen.getByText("Resources")).toBeInTheDocument();
    expect(screen.getByTitle("Context used: 36%")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    fireEvent.click(screen.getByRole("button", { name: "Queue message" }));
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("speaks the site's language with the app's own strings", async () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <MissionComposer contextUsage={0.5} branch="main" dirty model="Claude Sonnet 5.5" />
      </I18nProvider>,
    );
    expect(await screen.findByText("¿Cuál es la misión?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enviar" })).toBeInTheDocument();
    expect(screen.getAllByText("Autónomo").length).toBeGreaterThan(0);
    expect(screen.getByText("Procesos")).toBeInTheDocument();
    expect(screen.getByText("Recursos")).toBeInTheDocument();
    expect(screen.getByTitle("Contexto usado: 50%")).toBeInTheDocument();
    expect(screen.getByTitle("Claude Sonnet 5.5 Medio")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Cambios sin commitear" })).toBeInTheDocument();
  });
});
