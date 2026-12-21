import path from "node:path";

export async function prepareDemo(page, root, phone, theme) {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://localhost") return route.abort();
    const file = path.resolve(
      root,
      "." + decodeURIComponent(url.pathname).replace("/desktop-demo/", "/"),
    );
    if (!file.startsWith(root + path.sep)) return route.abort();
    return route.fulfill({ path: file }).catch(() => route.abort());
  });
  await page.goto(
    "http://localhost/" + (phone ? "index.html" : "desktop-demo/demo.html"),
  );
  if (phone) {
    await page.locator("flt-semantics-placeholder").evaluate((e) => e.click());
    await page.getByRole("button", { name: "Dismiss" }).click();
    await page.getByRole("button", { name: "Demo" }).first().click();
    await page.getByRole("button", { name: "Continue to the demo" }).click();
    await page.waitForTimeout(900);
  } else {
    await page.getByRole("button", { name: "Add project" }).waitFor();
    await page.waitForTimeout(1100);
    // The demo entry suppresses pointer events while the scripted tour runs.
    await page.addStyleTag({
      content: "body * {pointer-events:auto!important}",
    });
    await page.evaluate((theme) => {
      document.documentElement.dataset.theme =
        theme === "light" ? "graphite-light" : "graphite";
      const original = window.fetch;
      window.fetch = async (url, ...args) => {
        // Fixtures in ProviderConnectionsCard.test.tsx and McpSettingsSection.test.tsx.
        if (String(url).includes("runtime-providers"))
          return Response.json({
            providers: [
              { id: "claude", kind: "cli", cli: "claude" },
              {
                id: "local",
                kind: "openai-compatible",
                baseUrl: "http://192.168.68.74:8080/v1",
                apiKeyEnv: "LOCAL_OLLAMA_API_KEY",
              },
            ],
            status: {
              claude: {
                installed: true,
                executable: true,
                version: "2.1.198",
                authState: "authenticated",
              },
              local: {
                reachable: true,
                authState: "authenticated",
                models: ["qwen3.5-9b:latest"],
                latencyMs: 80,
              },
            },
          });
        if (String(url).includes("mcp-admin"))
          return Response.json({
            enabled: false,
            running: false,
            activeSessions: 0,
            toolCount: 5,
            tiers: { write: false, aiSpawn: false, destructive: false },
          });
        if (String(url).includes("webhooks"))
          return Response.json({ webhooks: [] });
        if (String(url).includes("/agent/models"))
          return Response.json({
            models: [{ value: "sonnet", label: "Sonnet", default: true }],
            efforts: ["low", "medium", "high"],
            supportsImageInput: false,
          });
        return original(url, ...args);
      };
    }, theme);
    await page.waitForTimeout(350);
  }
}
