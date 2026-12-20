<!-- guide-revision: desktop-4 -->

# The mobile companion {#mobile-companion}

Follow missions from your phone with Companion.

PWA 1.0.1+5 and Desktop 4.0.0 have different command sets. Only use controls supported by both versions and your permissions. Save Specs, manage chains, recover work and merge on Desktop. After reconnecting, check receipt there before resending.

## Before you start

- **Use the latest Specrails Desktop.** The app needs a recent Desktop. With an older one it shows **Update Specrails Desktop**: update Desktop (**Settings ▸ Updates**), then check again.
- **Open the app.** On your phone, go to [Companion](https://specrails.dev/companion-app/) and add it to your Home Screen.
- **Just looking?** Open the demo. It has sample data and every screen, but its actions only answer that the demo is for looking.

## Pair your phone

Pairing uses two QR codes, so you never type anything:

1. On Desktop, choose **Companion** in the title bar (it opens **Settings ▸ Mobile**). **Turn on** mobile access and choose **Pair web companion**. A QR code appears.
2. In the app on your phone, choose **Connect to Desktop** and scan it. The phone then shows a QR code of its own.
3. On Desktop, press **Scan phone's code** and hold the phone up to your computer's camera. Desktop says **✓ Paired**.

Use the two QR codes. Only use manual pairing if both devices offer the same procedure.

You can pair one phone with several Desktops, such as a work Mac and a home Mac. **Settings ▸ Paired Desktops** in the app lists them, and the title on Home switches between them.

## Find your way around

- **The menu.** Tap the round button at the top left, or swipe right on the first screen. It holds **Needs you**, your **Projects**, your **Recents** missions and **See all**. At the bottom are **Settings**, **Search** and **New mission**.
- **Search.** **Search** in the menu finds missions (titles and messages), Specs, files and projects, grouped by kind.
- **Back and Forward.** Swipe right to go back and left to go forward, like in a browser. The screen you are going to shows underneath as you swipe.
- **Home.** **What shall we work on?** Pick a project and a model under it, describe the mission and send. Above it, the **Needs you** card lists what waits for you.

## What you can do from the phone

### Missions

In a mission you can:

- send a message while it works: it waits under **Queued for the next turn**, where you can edit it, **Steer now** or remove it.
- attach a photo or a file with **+**. Attachments do not work with local engines.

Under each agent reply you have **Copy** and **Branch from here**. A branch is a new mission with the conversation up to that point. The mission's **…** menu has **Branch into a new mission**, **Rename**, **Add to favorites**, **Archive** and **Move to trash** (with **Undo**). Favorites are the same ones Desktop shows.

### Needs you

**Needs you** groups by project everything waiting for you, as the Desktop [inbox](../getting-started/7-the-inbox.md) does. You can snooze a row or mark it as done; Desktop sees the same.

Seeing a request in the inbox does not grant permission to act. Missions and decisions on the phone require access to every project.

### Project options

A project's **…** menu opens its settings, **Code** (the project's files) and **Trash**. **Trash** keeps deleted missions and Specs; **Restore** brings one back. Deleting for good is done on Desktop.

**Analytics** shows AI spend and its trend and tokens, for 7, 30 or 90 days and per provider.

### Tablets

On a wide screen, missions show the list next to the conversation, and two missions side by side. With a keyboard, **⌘↵** sends, **Esc** goes back and **⌘1–3** switch sections.

### Light or dark

**Settings ▸ Appearance ▸ Theme** in the app has **System**, **Light** and **Dark**.

## Permissions

The phone follows the same rules as Desktop's [MCP server](5-mcp-server.md). **Settings ▸ MCP** on Desktop decides what it may do: make changes, spend money on AI work, or take steps that cannot be undone. A switched-off action says so on the phone.

A step that spends money shows its cost first. A step that cannot be undone shows exactly what it will do and waits for your **Yes**.

In **Settings ▸ Mobile** on Desktop, you can limit a paired device to some projects. That device keeps Specs, rails and Needs you for those projects. Missions need access to every project.

## Away from your Wi-Fi

The phone talks to your computer directly, over an encrypted connection. Your missions, specs and code never pass through a server of ours.

Only reconnecting uses one: when the app opens again, the phone and Desktop find each other through a small mailbox at specrails.dev. It carries the connection details (network addresses and device identifiers), which expire after 60 seconds, and nothing about your projects.

On the same Wi-Fi it simply works. Away from home, put both devices on the same private network, for example with **Tailscale**: install it on the computer and on the phone and sign in to the same account.

## Troubleshooting

- **It does not pair or reconnect.** Check that both devices are on the same Wi-Fi or the same private network, and that the network does not isolate devices from each other. Make sure Desktop is running and **Settings ▸ Mobile** shows access on. Then open the pairing screen again for a fresh QR code.
- **It shows Update Specrails Desktop.** Update Desktop on your computer, then check again.
- **An action says it is turned off.** Turn it on in Desktop's **Settings ▸ MCP**.
- **A project is missing.** The device may be limited to some projects in Desktop's **Settings ▸ Mobile**.

## Good to know

- Alerts appear only while the app is open.
- **Keep Desktop running.** The app talks to a running Desktop. If your computer sleeps or Desktop closes, live updates pause until it is back. [Keep computer awake](../insights/4-background-processes.md) prevents it.
- **Nothing runs on the phone.** Repositories, provider sessions and the agents' work stay on your computer.
