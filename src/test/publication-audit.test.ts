/// <reference types="node" />
import { docPathToSlug } from "@/lib/docs-registry";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(file, "utf8");
const audit = (name: string) => read("docs/auditoria/" + name);
const table = (name: string) => audit(name + ".tsv").trimEnd().split("\n").slice(1).map(row => row.split("\t"));
const inventory = table("inventario");
const historicalHashes = JSON.parse(audit("web-1.23.json"));
const cross = table("guia");
const report = audit("README.md");
const tour = audit("recorrido.md");
const rows = (kind: string) => inventory.filter(([type]) => type === kind);
const findings = report.split("\n").filter(line => /^\|F\d/.test(line));

describe("publication audit 1.23.0", () => {
  it("indexes public assets, routes and every guide translation", () => {
    for (const row of inventory) {
      expect(row).toHaveLength(5);
      expect(row.every(Boolean)).toBe(true);
    }
    const assets = readdirSync("public", { recursive: true, withFileTypes: true })
      .filter(f => f.isFile() && f.name !== ".htaccess").map(f => f.parentPath + "/" + f.name);
    expect(inventory.map(r => r[4]).filter(f => assets.includes(f)).sort()).toEqual(assets.sort());
    const languages = "de en es fr it ja pt zh";
    const app = read("src/App.tsx");
    expect(app).toContain('path=":slug"');
    expect(app).toContain('path="/replica/:scene"');
    for (const [, path, target] of app.matchAll(/<Route path="([^":]+)" element=\{<(?:Navigate to="([^"]+)")?/g)) {
      const language = path === "*" ? "en" : path === "/privacy" ? "en es" : languages;
      expect(rows("ruta")).toContainEqual(["ruta", path, language, target ? "redirección " + target : "publicada", "src/App.tsx"]);
    }
    const scenes = read("src/components/demos/scenes.ts");
    const loaders = [...scenes.matchAll(/(\w+): \(\) => import\("@\/(.+?)"\)/g)];
    expect(loaders).toHaveLength(7);
    for (const [, name, file] of loaders) {
      expect(rows("demo")).toContainEqual(["demo", "/#demo-" + name, languages, "publicada en escritorio", "src/" + file + ".tsx"]);
    }
    expect(rows("demo")).toContainEqual(["demo", "/ y /companion", languages, "publicada", "src/components/demos/CompanionDemo.tsx"]);
    const phone = JSON.parse(scenes.match(/PHONE_SCENES = (\[.*?\])/)![1]);
    expect(rows("réplica").map(row => row.slice(1,4))).toEqual(phone.map((name: string) => ["/replica/" + name, languages, "publicada noindex"]));
    for (const [kind, suffix, status] of [["PWA", "", "externa publicada"], ["demo PWA", " → Demo", "publicada, solo lectura"], ["privacidad PWA", " → Privacy Policy", "publicada en app"]]) {
      expect(rows(kind).map(row => row.slice(1,4))).toEqual([["/companion-app/" + suffix, languages, status]]);
    }
    for (const [kind, url, lang, state, file] of inventory.filter(row => assets.includes(row[4]))) {
      expect(url).toBe(file.slice(6));
      const archive = ["grabación", "captura"].includes(kind) && !url.startsWith("/companion/");
      expect(state).toBe(archive ? "archivo público sin mostrar" : "público");
      expect(lang).toBe(kind === "episodio" ? languages : /\.(png|webp|webm|mp4|md|html)$|llms.txt$/.test(file) ? "en" : "—");
    }
    expect(rows("guía").every(row => row[3] === "publicada")).toBe(true);
    // 1.23 is an immutable snapshot. The current guide is tested separately.
    const guides = Object.keys(historicalHashes).map(key =>
      ["/docs/" + docPathToSlug(key), key.split("/")[0], "src/content/guide/" + key]);
    expect(guides).toHaveLength(376);
    expect(rows("guía").map(r => [r[1], r[2], r[4]]).sort()).toEqual(guides.sort());
    expect(rows("agentes")).toHaveLength(3);
    expect(rows("captura")).toHaveLength(17);
  });

  it("covers both guide trees and ties each comparison to a versioned finding", () => {
    expect(cross.filter(r => r[0] !== "—").map(r => r[0]).sort())
      .toEqual(rows("guía").map(r => r[4].replace("src/content/guide/", "")).sort());
    const ref = JSON.parse(audit("referencia.json"));
    const desktop = cross.map(r => r[1]).filter(x => x !== "—");
    expect(desktop.sort()).toEqual(Object.keys(ref.desktop).sort());
    const topics: Record<string, string> = {
      agents: "2222", building: "236332", "getting-started": "55444444", insights: "6666",
      integrations: "5667899", missions: "116111", pipeline: "222222", settings: "666666666", specs: "1111",
    };
    for (const [web, app, status, id] of cross) {
      const [, category, article] = (web === "—" ? app : web).split("/");
      expect(id).toBe("F" + topics[category][parseInt(article, 10) - 1]);
      expect(findings.some(line => line.startsWith("|" + id + " ·"))).toBe(true);
      if (web === "—") expect(status).toBe("solo Desktop");
      else if (app === "—") expect(status).toBe("solo web");
      else if (web !== app) {
        expect(status).toBe("sucesor");
        expect(app.split("/")[0]).toBe(web.split("/")[0]);
        if (web.includes("pipeline/6-")) expect(app).toContain("building/6-agent-safety-policy");
      } else {
        const digest = historicalHashes[web];
        expect(digest).toMatch(/^[a-f0-9]{64}$/);
        expect(status, web).toBe(digest === ref.desktop[app] ? "igual" : "revisado");
      }
    }
    for (const value of Object.values<string>(ref.build)) expect(report).toContain(value);
    for (const [term, [file, line]] of Object.entries<[string, number]>(ref.companion)) {
      expect(report).toContain(term);
      expect(report).toContain(file.replace("features/", ""));
      expect(line).toBeGreaterThan(0);
    }
    for (const term of Object.keys(ref.core)) expect(report).toContain(term);
    expect(report).toMatch(/C README.*Gemini, Kimi.*OpenAI.*sesiones.*verifica.*reglas/);
    expect(report).toMatch(/desktop_repository.dart.*specrails_runs.*loops_list.*ausentes en D/);
    expect(report).toMatch(/pipeline\/6 → D building\/6.*Claude.*Windows.*Processes/);
    for (const version of ["7.0.0", "4.0.0", "1.0.1+5", "Gemini", "Kimi", "specrails_runs"]) expect(report).toContain(version);
  });

  it("links each product claim to its own sources, user impact and remedy", () => {
    const evidence: Record<string, [RegExp, RegExp]> = {
      F1: [/missions\/6.*Explorar.*D missions\/2.*Intent/, /consentimiento.*Guardar como Spec.*Build it live.*Launch on a rail/],
      F2: [/pipeline.*loops.*C README.*D CHANGELOG/, /recetas.*Fixer.*Retirar editor.*pruebas por criterio.*revisión independiente/],
      F3: [/building\/2,4,5.*C docs\/host-verification.*execution-slots/, /línea base.*no puede predecir.*fallos previos.*checkout.*cadenas.*una PR/],
      F4: [/ProjectsDemo.*Builder.*Milestone.*D getting-started/, /backlog automático.*repositorio vacío.*misión inicial.*contexto/],
      F5: [/integrations\/1.*C README.*Gemini, Kimi.*OpenAI.*W.*download-copy.*llms/, /descartan proveedores.*motor local.*prueba de conexión.*sesiones residentes.*lotes.*C aloja sesiones.*verifica.*turnos.*reglas.*D gestiona Git/],
      F6: [/W insights\/1.*missions\/3.*D insights\/1.*building\/3/, /cuota y gasto.*coste de run.*tiempo y gasto de la Spec.*autónomo espera.*directo continúa.*permiso.*PR borrador automáticamente.*aprobación en directo.*Merge/],
      F7: [/integrations\/4.*desktop_repository.dart.*specrails_runs.*loops_list.*ausentes en D.*pairing_screen.dart.*ocho caracteres/, /bloqueo.*doble QR.*pareja de versiones probada.*simulador.*solo lectura/],
      F8: [/mcp.md.*specrails_runs.launch.*loops_list.*tools\/index.ts.*sin runs/, /automatizaciones.*Regenerar.*tools\/list.*specs record.*wait/],
      F9: [/integrations\/6.*Webhooks.*Agent Chat.*Tapflow/, /notificar.*eventos.*firma opcional.*ping.*Plugins/],
    };
    for (const [id, [source, effect]] of Object.entries(evidence)) {
      const row = findings.find(line => line.startsWith("|" + id + " ·"))!;
      const [, , comparison, recommendation] = row.split("|");
      expect(comparison, id).toMatch(source);
      expect(recommendation, id).toMatch(effect);
    }
    const mobile = report.split("## Companion en ambos sentidos")[1].split("## Comprobación")[0];
    expect(mobile).toMatch(/spec_notes.*rails_zone.*cola retirada/);
    expect(mobile).toMatch(/criterios.*cadenas.*mission_cards.*posponer/);
    expect(mobile).toMatch(/deliveries_screen.*Merge.*reconexión/);
    expect(mobile).toMatch(/mission_attachments.*Branch from here.*Mantener adjuntos/);
    expect(mobile).toMatch(/project_trash_screen.*restore.*Conservar restauración/);
    expect(mobile).toMatch(/analytics_tab.*tokens.*Omitir promedio/);
    expect(mobile).toMatch(/missions_screen.*Open beside.*Mantener pantalla partida/);
  });

  it("traces every demo and bounds each sequence by the player clock", () => {
    const sequence = (id: string) => tour.split("\n").find(line => line.startsWith("|" + id + "|"))!;
    expect(tour).toMatch(/simulaciones React.*reales los clics.*ejemplos.*Ninguno/);
    expect(tour).toMatch(/React real con puente Tauri simulado y datos de muestra/);
    expect(tour).toMatch(/animaciones guionizadas con datos ficticios/);
    const decisions: Record<string, string> = {
      intent: "guardado", rails: "supervisor", loops: "Retirar", providers: "misión",
      observability: "parada", mcp: "catálogo", projects: "repositorio", Companion: "simulación",
    };
    for (const [name, decision] of Object.entries(decisions)) expect(sequence(name).split("|")[3]).toContain(decision);
    for (const [, , , , file] of rows("demo")) {
      const id = file.split("/").pop()!.replace("Demo.tsx", "");
      expect(sequence(id === "Companion" ? id : id.toLowerCase())).toMatch(/F\d/);
    }
    expect(sequence("PWA")).toContain("disabled");
    const episodeReview: [string[], RegExp][] = [
      [["misión", "Spec", "teléfono", "ejecución", "revisión"], /F1.*F5.*F7.*guardado explícito.*revisión independiente/],
      [["añadir", "proyecto", "transición", "Builder"], /F4.*clonar.*proyecto vacío.*misión/],
      [["Explore", "traspaso"], /F1.*aclaración.*Spec guardada/],
      [["raíl", "grafo", "selección", "ejecución", "listo"], /F2.*Retirar.*loops.*verificación.*revisión/],
      [["configuración", "terminal", "resultado", "petición", "app", "espera", "resultado"], /F8.*Connect.*doctor.*catálogo/],
      [["tablero", "Jira", "lanzamiento"], /F6.*F1.*plugins.*Spec sincronizada/],
      [["doble QR", "decisión móvil", "escritorio"], /F7.*Suspender.*PR.*validar/],
      [["tablero", "revisión", "versión", "fusión", "raíl"], /F6.*misma rama.*checks.*Merge humano/],
      [["parada", "diagnóstico", "intento", "límite", "reinicio"], /F6.*F3.*espera recuperable.*regla.*building\/1/],
      [["ordenar", "raíles", "Launch all", "paralelo", "Inbox", "resultados"], /F2.*F3.*Retirar.*independientes.*cadena secuencial/],
    ];
    expect(rows("episodio")).toHaveLength(episodeReview.length);
    for (const [, , , , file] of rows("episodio")) {
      const html = read(file.replace("public/", "docs/auditoria/1.23/"));
      const holds: number[][] = JSON.parse(html.match(/const HOLDS=(.*?);/)![1]);
      const duration = Number(html.match(/DUR=([\d.]+)/)![1]) + holds.reduce((sum, h) => sum + h[1], 0);
      const line = sequence(file.match(/ep\d+/)![0]);
      const [topics, correction] = episodeReview[Number(file.match(/ep(\d+)/)![1])];
      const [, , timeline, verdict] = line.split("|");
      const descriptions = timeline.split(" · ").map(part => part.replace(/^\d+ /, ""));
      ["portada", ...topics, "cierre", "fin"].forEach((term, i) => expect(descriptions[i], file).toContain(term));
      expect(verdict, file).toMatch(correction);
      const marks = timeline.split(" · ").map(s => parseInt(s, 10));
      // Story boundaries in the timeline comment, before reading holds.
      const story = file.includes("ep0") ? [0,4.5,33.5,45,59.5,68,95] :
        [...html.match(/^\/\* A .*$/m)![0].matchAll(/[A-Z] ([\d.]+)–([\d.]+)/g)];
      const cuts = story.flatMap(cut => typeof cut === "number" ? [cut] : [+cut[1]]);
      const closing = Number(html.match(/a:([\d.]+),b:[\d.]+,fn:sClose/)![1]);
      if (!file.includes("ep0")) cuts.push(closing);
      const boundaries = [...new Set(cuts.filter(t => t <= (file.includes("ep0") ? 95 : closing)))];
      expect(marks.length,file).toBe(boundaries.length + 1);
      boundaries.forEach((t, i) => {
        const wall = t + holds.reduce((sum, [at, delay]) => sum + (at < t ? delay : 0), 0);
        expect(Math.abs(marks[i] - wall), file + " at " + t).toBeLessThan(0.6);
      });
      expect(marks[0]).toBe(0);
      expect(marks.length).toBeGreaterThanOrEqual(5);
      expect(marks.every((t, i) => !i || t > marks[i-1])).toBe(true);
      expect(Math.abs(duration - marks[marks.length - 1])).toBeLessThan(1);
      expect(line).toMatch(/F\d/);
    }
    for (const clip of JSON.parse(read("docs/auditoria/1.23/product/recordings.json")).recordings) {
      expect(rows("grabación").filter(r => r[1].includes(clip.file))).toHaveLength(2);
      const spans = [...sequence(clip.id).matchAll(/(\d+)–(\d+)/g)];
      const observations: Record<string, [number[], string, string]> = {
        board: [[0,3,6,7], "WebSocket", "panel de Spec"],
        "loop-builder": [[0,1,5], "Decision", "Retirar"],
        "mission-control": [[0,4,10], "Claude y Codex", "selector"],
      };
      const [starts, observation, correction] = observations[clip.id];
      const [, , events, decision] = sequence(clip.id).split("|");
      expect(events).toContain(observation);
      expect(events.split(" · ").every(part => /^\d+–\d+ .{10,}/.test(part))).toBe(true);
      expect(decision).toContain(correction);
      expect(decision).toMatch(/F\d/);
      expect(spans.map(m => +m[1])).toEqual(starts);
      expect(spans.length).toBeGreaterThanOrEqual(3);
      spans.forEach((m, i) => expect(+m[1]).toBe(i ? +spans[i-1][2] : 0));
      expect(Number(spans[spans.length - 1][2])).toBe(clip.durationSeconds);
    }
  });

  it("separates status and orders actionable findings by impact", () => {
    for (const section of ["Vigente", "Obsoleto", "Ausente", "No verificable"]) expect(report).toContain("## " + section);
    const section = (name: string) => report.split("## " + name)[1].split("\n## ")[0];
    expect(section("Vigente")).toMatch(/instaladores/i);
    expect(section("Vigente")).toMatch(/Jira.*Tapflow/);
    expect(section("Vigente")).toContain("60 s");
    expect(section("No verificable")).toMatch(/DemoRepository.*interoperabilidad.*emparejados/);
    expect(section("No verificable")).toMatch(/Agent Chat.*binario/);
    expect(section("No verificable")).toMatch(/Hub.*versión.*Retirar/);
    expect(section("Ausente")).toContain("F5 · P0");
    expect(section("Obsoleto")).toContain("F1 · P0");
    expect(findings).toHaveLength(9);
    for (const line of findings) {
      expect(line).toMatch(/^\|F\d · P[01]\|.+\|.+\|$/);
      expect(line).toMatch(/\bD\b/);
      expect(line).toMatch(/\bW\b/);
    }
    for (const section of report.split("\n## ")) {
      const priorities = [...section.matchAll(/^\|F\d · P(\d)/gm)].map(m => m[1]);
      expect(priorities).toEqual([...priorities].sort());
    }
  });
});
