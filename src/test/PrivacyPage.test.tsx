import { afterEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider, type LanguageId } from "@/lib/i18n";
import PrivacyPage from "@/pages/PrivacyPage";

function renderPrivacyPage(language: LanguageId = "en") {
  window.localStorage.setItem("specrails-web:language", language);
  return render(
    <MemoryRouter>
      <I18nProvider>
        <PrivacyPage />
      </I18nProvider>
    </MemoryRouter>,
  );
}

const cloud = () => screen.getByRole("region", { name: "Specrails Cloud" });

afterEach(() => window.localStorage.clear());

describe("PrivacyPage", () => {
  it("describes local storage, signaling and external services without a LAN-only promise", () => {
    renderPrivacyPage();

    expect(
      screen.getByRole("heading", { level: 1, name: /privacy policy/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Some features connect to external services/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /Local workspace and device storage/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Companion connections/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Mailbox payloads expire after 60 seconds/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Plausible Analytics/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Nothing ever leaves your network/i),
    ).not.toBeInTheDocument();
  });

  it("links contact to the Specrails desktop repository", () => {
    renderPrivacyPage();

    expect(
      screen
        .getAllByRole("link", { name: "GitHub" })
        .some(
          (link) =>
            link.getAttribute("href") ===
            "https://github.com/fjpulidop/specrails-desktop",
        ),
    ).toBe(true);
    expect(
      screen.getByText(/Anyone can read what you write there/i),
    ).toBeInTheDocument();
  });

  it.each([
    [
      "en",
      "Last updated: December 25, 2026",
      [
        /is optional.*Nothing is sent to it until you sign in/i,
        /GitHub user name and account number.*no permission.*drops GitHub’s token/i,
        /name, system and kind of your computers and phones, their public keys.*last seen/i,
        /encrypted before leaving your computer, with keys the server does not have/i,
        /how many pieces each one holds, their size, when they change and which computer changed them/i,
        /not sold and not used for advertising.*no analytics in the service/i,
        /hosted by Hostinger/i,
        /signs in, or asks for something, from the same address.*address is only in memory.*does not write it down.*own access logs/i,
        /After you delete the account: the random number it had here and the date/i,
        /ask each other: eight days/i,
        /you removed: its name, system, public key and dates stay in the account/i,
        /daily copies of the database: about five weeks/i,
        /Delete the whole account, also in Settings ▸ Profiles in Desktop.*What is on your computers stays/i,
        /authorized apps in your GitHub settings/i,
        /no longer have any computer that can get in.*write to the project/i,
        /unlocked computer or phone of yours can read/i,
        /trust the page that serves the app/i,
        /lose every computer and the recovery code, nobody can open.*not even Specrails/i,
        /turn on notices on a phone.*for each computer, where and how.*permissions for the next 41 days.*encrypted, and the server can open none of it/i,
        /Which phones have notices on, from which computers, when a phone renews its permissions and for which days/i,
        /does not see the notices, and nobody tells it when one is sent.*can guess when the first one of a day goes out/i,
        /are off until you turn them on in Companion/i,
        /straight from your computer, encrypted.*Apple, Google or Mozilla.*comes from Specrails, the internet address of your computer, when it is sent, to which phone and which ones are about the same thing, but not what they say.*up to 12 hours/i,
        /with the screen locked too, so they name nothing unless you choose/i,
        /send notices to a phone: until you turn them off there, or that phone signs out or is removed/i,
        /Settings ▸ Cloud ▸ Notices in Companion/i,
        /seen by whoever has it in their hand, without unlocking it/i,
        /computer that you remove stops sending notices.*until you open Companion on that phone: for up to a day, or for about 41 days with the help of whoever runs the server, and longer if the server also hid.*Turning that computer off.*ends it in any case.*may appear later, if the phone was off/i,
      ],
    ],
    [
      "es",
      "Última actualización: 25 de diciembre de 2026",
      [
        /es opcional.*No se le envía nada hasta que entras/i,
        /nombre de usuario y tu número de cuenta de GitHub.*ningún permiso.*descarta su token/i,
        /nombre, el sistema y el tipo de tus ordenadores y teléfonos, sus claves públicas.*última vez/i,
        /se cifra antes de salir de tu ordenador, con claves que el servidor no tiene/i,
        /cuántas piezas hay en cada uno, su tamaño, cuándo cambian y qué ordenador las cambió/i,
        /No se vende ni se usa para publicidad.*no hay analítica/i,
        /alojado en Hostinger/i,
        /se entra, o se le pide algo, desde la misma dirección.*dirección solo está en memoria.*no la anota.*registros de acceso/i,
        /Después de borrar la cuenta: el número aleatorio que tenía aquí y la fecha/i,
        /se piden entre sí: ocho días/i,
        /que has quitado: su nombre, su sistema, su clave pública y sus fechas siguen en la cuenta/i,
        /copias diarias de la base de datos: unas cinco semanas/i,
        /Borrar la cuenta entera, también en Ajustes ▸ Perfiles de Desktop.*Lo que hay en tus ordenadores se queda/i,
        /aplicaciones autorizadas en los ajustes de GitHub/i,
        /no tienes ningún ordenador que pueda entrar.*escribe al proyecto/i,
        /ordenador o un teléfono tuyo desbloqueado puede leer/i,
        /confías también en la página que sirve la app/i,
        /pierdes todos los ordenadores y el código de recuperación, nadie puede abrir.*tampoco Specrails/i,
        /activas los avisos en un teléfono.*para cada ordenador, adónde y cómo.*permisos para los próximos 41 días.*cifrado, y el servidor no puede abrir nada de ello/i,
        /Qué teléfonos tienen los avisos activados, de qué ordenadores, cuándo renueva un teléfono sus permisos y para qué días/i,
        /No ve los avisos, y nadie le dice cuándo sale uno.*Puede suponer cuándo sale el primero de un día/i,
        /Están desactivados hasta que los activas en Companion/i,
        /directamente desde tu ordenador, cifrado.*Apple, Google o Mozilla.*viene de Specrails, la dirección de internet de tu ordenador, cuándo se envía, a qué teléfono y cuáles son de la misma cosa, pero no lo que dicen.*hasta 12 horas/i,
        /también con la pantalla bloqueada, así que no nombran nada, salvo que elijas/i,
        /enviar avisos a un teléfono: hasta que los desactivas en él, o ese teléfono cierra sesión o lo quitas/i,
        /Ajustes ▸ Nube ▸ Avisos de Companion/i,
        /puede verlos quien lo tenga en la mano, sin desbloquearlo/i,
        /ordenador que quitas deja de enviar avisos.*hasta que abras Companion en ese teléfono: un día como mucho, o unos 41 días con la ayuda de quien lleva el servidor, y más si el servidor también.*Desactivar ese ordenador.*lo corta en cualquier caso.*puede salir más tarde, si el teléfono estaba apagado/i,
      ],
    ],
  ] as const)("says in %s what Specrails Cloud keeps, sees and deletes", (language, updated, facts) => {
    renderPrivacyPage(language);

    expect(screen.getByText(updated)).toBeInTheDocument();
    for (const fact of facts)
      expect(within(cloud()).getByText(fact)).toBeInTheDocument();
  });

  it("calls computers and phones by their name in the cloud section", () => {
    for (const language of ["en", "es"] as const) {
      const { unmount } = renderPrivacyPage(language);
      expect(cloud()).not.toHaveTextContent(/device|dispositivo/i);
      unmount();
    }
  });

  it("has the same cloud parts and points in both languages", () => {
    const shape = (language: LanguageId) => {
      const { unmount } = renderPrivacyPage(language);
      const found = Array.from(
        cloud().querySelectorAll("h2, h3, p, li"),
        (element) => element.tagName,
      );
      unmount();
      return found;
    };
    expect(shape("es")).toEqual(shape("en"));
  });

  it("does not say that Companion only works with a paired Desktop", () => {
    renderPrivacyPage();
    expect(
      screen.getByText(
        /companion\.specrails\.dev can also sign in to Specrails Cloud, and then it needs no paired Desktop/i,
      ),
    ).toBeInTheDocument();
  });

  it.each([
    ["en", /companion-app loads its engine and some fonts from Google.*a reader from unpkg\.com/i],
    ["es", /companion-app carga su motor y algunas tipografías de Google.*un lector de unpkg\.com/i],
  ] as const)("says in %s who else serves the web app", (language, fact) => {
    renderPrivacyPage(language);
    expect(screen.getByText(fact)).toBeInTheDocument();
  });
});
