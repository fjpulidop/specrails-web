import { useState } from "react";
import { Options, Tour } from "./Tour";

const queries = {
  "specrails_overview(app)": { projects: ["acme-storefront"] },
  "specrails_inbox(list)": { items: [{ ref: "spec:acme-storefront/14", status: "on_review" }] },
};

export default function McpDemo() {
  const [query, setQuery] = useState("");
  return (
    <Tour id="mcp">
      <Options choices={Object.keys(queries)} onPick={setQuery} selected={query} />
      <pre aria-live="polite" className="min-h-32 whitespace-pre-wrap rounded-xl bg-zinc-950 p-4 text-sm text-emerald-300">
        {query ? JSON.stringify(queries[query as keyof typeof queries], null, 2) : "› _"}
      </pre>
    </Tour>
  );
}
