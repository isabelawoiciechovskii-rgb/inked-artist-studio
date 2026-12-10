import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

// The real front end is plain HTML/CSS/JS in public/app; this route forwards to it.
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "INK.WALL — Tatuadores e portfólios" },
    { name: "description", content: "Encontre tatuadores, conheça seus trabalhos e converse sobre sua próxima tatuagem na INK.WALL." },
    { property: "og:title", content: "INK.WALL — Tatuadores e portfólios" },
    { property: "og:description", content: "Perfis, portfólios e conversas com tatuadores na INK.WALL." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/app/index.html");
  }, []);
  return <a href="/app/index.html">Abrir INK.WALL</a>;
}
