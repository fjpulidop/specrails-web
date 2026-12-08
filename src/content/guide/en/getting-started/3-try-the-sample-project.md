<!-- guide-revision: mission-first-v1 -->

# Try the sample project

The sample project lets you watch a spec become a reviewed change before you point Specrails at your own code. It is a small tic-tac-toe web game with three ready-made specs, and it ends at a real review packet.

## Create it

On the welcome screen, choose **Try it on a sample project**. Before anything happens, the dialog says what it creates (a small game in its own Git repository, with three specs on the board), where (by default `~/Specrails Samples/tic-tac-toe`; you can pick another folder, and an existing folder is never overwritten) and what a run would roughly cost. A dollar range appears only when your provider bills per use; on a subscription plan it says there is no extra charge, and a local engine has no API cost.

Creating the sample runs nothing and costs nothing. Choose **Create sample project** and you land on the Board.

## Follow the three steps

A small guide card points at the real Board one step at a time. You can dismiss it; the **Sample project** pill brings it back.

1. **The spec.** Each spec says what to build and how to know it is done.
2. **The rail.** **Run the first spec** launches it with bounded settings: the cheapest available model and a per-run limit that pauses and asks before passing $1. A configured local engine can run it instead.
3. **The review.** Nothing is merged on its own. The review packet shows what changed and lets you accept or discard it.

If no provider is installed and signed in yet, you get **Watch a recorded run** instead: a clearly labelled replay that runs and charges nothing. Sign in to a provider, then choose **Check again** to switch to a real run.

## Move on to your own project

The guide ends with **Now add your own project**. **Remove sample** unregisters the sample; its folder stays on disk unless you also choose to delete it, which cannot be undone. To replay the product tour later, open **Docs** and choose **Replay tour**, or search for it in the command palette.

Next: [add your project](/docs/getting-started-adding-your-first-project).
