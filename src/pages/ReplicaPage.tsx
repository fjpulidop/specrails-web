import { lazy, useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { isPhoneScene, SCENES } from "@/components/demos/scenes";

// A phone's window plays by itself. The real app (`IntentScene`) waits for the
// visitor, so this frame keeps the animated replica until the app has a script.
const PlayingIntent = lazy(() => import("@/components/demos/IntentDemo"));

/*
 * One Desktop replica on an empty page. The phone landing frames it at a
 * computer's width and scales the frame down, so the replica's responsive
 * layout is the desktop one: a whole window, seen small. Not a page to land
 * on: it is kept out of search engines.
 */
export default function ReplicaPage() {
  const { scene } = useParams();

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  if (!isPhoneScene(scene)) return <Navigate to="/" replace />;
  const Scene = scene === "intent" ? PlayingIntent : SCENES[scene];
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <Scene />
    </main>
  );
}
