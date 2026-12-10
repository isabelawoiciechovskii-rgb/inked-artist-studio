import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

// The real front end is plain HTML/CSS/JS in public/app; this route forwards to it.
export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "INK.WALL — Tatuadores" }] }),
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/app/index.html");
  }, []);
  return <a href="/app/index.html">Abrir INK.WALL</a>;
}
