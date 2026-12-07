import type { APIRoute } from "astro";
import { renderDefaultOgPng } from "../../lib/og";

export const GET: APIRoute = async () => {
  const png = await renderDefaultOgPng();
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
    },
  });
};
