import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { isPhoneScene, SCENES } from "@/components/demos/scenes";

/** Standalone links shared before the phone landing gained inline controls. */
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
  const Scene = SCENES[scene];
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <Scene />
    </main>
  );
}
