import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { formatISO, getDiaryTitle } from "../../../lib/format";
import { renderArticleOgPng } from "../../../lib/og";

export const getStaticPaths: GetStaticPaths = async () => {
  const entries = await getCollection("diary");
  return entries.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { entry } = props as { entry: CollectionEntry<"diary"> };
  const png = await renderArticleOgPng({
    kind: "DIARY",
    date: formatISO(entry.data.date),
    title: getDiaryTitle(entry.data.date, entry.data.title),
  });

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
    },
  });
};
