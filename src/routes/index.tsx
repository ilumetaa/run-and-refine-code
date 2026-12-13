import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const Foundry = lazy(() => import("../game/Foundry"));

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Gearspire — Blood and Gears" },
    { name: "description", content: "Build a gear train, power the tower, and grow your pixel-art foundry." },
    { property: "og:title", content: "Gearspire — Blood and Gears" },
    { property: "og:description", content: "Build a gear train, power the tower, and grow your pixel-art foundry." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return (
    <ClientOnly fallback={<p role="status">Loading the foundry…</p>}>
      <Suspense fallback={<p role="status">Loading the foundry…</p>}>
        <Foundry />
      </Suspense>
    </ClientOnly>
  );
}
