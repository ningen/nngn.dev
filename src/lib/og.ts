import { readFile } from "node:fs/promises";
import path from "node:path";
import satori, { type SatoriOptions } from "satori";
import { Resvg } from "@resvg/resvg-js";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

type OgNode = {
  type: string;
  props: Record<string, unknown>;
};

let fontsPromise: Promise<SatoriOptions["fonts"]> | undefined;

function loadFonts(): Promise<SatoriOptions["fonts"]> {
  if (!fontsPromise) {
    const root = process.cwd();
    fontsPromise = Promise.all([
      readFile(
        path.resolve(root, "src/assets/fonts/ZenKakuGothicNew-Medium.ttf"),
      ),
      readFile(
        path.resolve(
          root,
          "node_modules/@fontsource/inter/files/inter-latin-500-normal.woff",
        ),
      ),
      readFile(
        path.resolve(
          root,
          "node_modules/@fontsource/inter/files/inter-latin-600-normal.woff",
        ),
      ),
      readFile(
        path.resolve(
          root,
          "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff",
        ),
      ),
    ]).then(([zenKakuMedium, interMedium, interSemiBold, jetbrainsMono]) => [
      {
        name: "Zen Kaku Gothic New",
        data: zenKakuMedium,
        weight: 500,
        style: "normal",
      },
      {
        name: "Inter",
        data: interMedium,
        weight: 500,
        style: "normal",
      },
      {
        name: "Inter",
        data: interSemiBold,
        weight: 600,
        style: "normal",
      },
      {
        name: "JetBrains Mono",
        data: jetbrainsMono,
        weight: 400,
        style: "normal",
      },
    ]);
  }
  return fontsPromise;
}

/**
 * 日本語(全角)と英数字(半角)の視覚幅を見積もる
 */
function visualLength(text: string): number {
  let len = 0;
  for (const ch of text) {
    // ASCII printable characters take roughly 0.55 of full-width CJK glyphs
    len += ch.codePointAt(0)! <= 0x7f ? 0.55 : 1;
  }
  return len;
}

function getTitleStyle(title: string): { fontSize: number; text: string } {
  const len = visualLength(title);
  if (len <= 46) {
    return { fontSize: 52, text: title };
  }
  if (len <= 64) {
    return { fontSize: 44, text: title };
  }
  if (len <= 88) {
    return { fontSize: 38, text: title };
  }

  let acc = 0;
  let clipped = "";
  for (const ch of title) {
    const w = ch.codePointAt(0)! <= 0x7f ? 0.55 : 1;
    if (acc + w > 118) {
      clipped += "…";
      break;
    }
    clipped += ch;
    acc += w;
  }
  return { fontSize: 34, text: clipped };
}

function buildFooter(): OgNode {
  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        borderTop: "1px solid #E5E9EE",
        paddingTop: "28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      },
      children: {
        type: "div",
        props: {
          style: {
            display: "flex",
            alignItems: "center",
            gap: "14px",
          },
          children: [
            {
              type: "div",
              props: {
                style: {
                  width: "38px",
                  height: "38px",
                  borderRadius: "9999px",
                  border: "1px solid #DFE5EB",
                  backgroundColor: "#F2F4F7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                },
                children: {
                  type: "svg",
                  props: {
                    width: "36",
                    height: "36",
                    viewBox: "0 0 160 160",
                    fill: "none",
                    children: [
                      {
                        type: "circle",
                        props: { cx: "54", cy: "62", r: "10", fill: "#191E24" },
                      },
                      {
                        type: "circle",
                        props: { cx: "106", cy: "62", r: "10", fill: "#191E24" },
                      },
                      {
                        type: "rect",
                        props: {
                          x: "42",
                          y: "100",
                          width: "76",
                          height: "14",
                          rx: "7",
                          fill: "#191E24",
                        },
                      },
                    ],
                  },
                },
              },
            },
            {
              type: "span",
              props: {
                style: {
                  fontFamily: "Inter",
                  fontSize: "24px",
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  color: "#202427",
                },
                children: "nngn.dev",
              },
            },
          ],
        },
      },
    },
  };
}

function buildCanvas(meta: OgNode, body: OgNode): OgNode {
  return {
    type: "div",
    props: {
      style: {
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#FAFAFA",
        border: "1px solid #E8ECEF",
        paddingTop: "76px",
        paddingRight: "88px",
        paddingBottom: "68px",
        paddingLeft: "88px",
        fontFamily: "Zen Kaku Gothic New",
        color: "#202427",
      },
      children: [meta, body, buildFooter()],
    },
  };
}

async function renderNodeToPng(node: OgNode): Promise<Uint8Array> {
  const fonts = await loadFonts();
  const svg = await satori(node as unknown as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
  });
  const resvg = new Resvg(svg, {
    fitTo: {
      mode: "width",
      value: OG_WIDTH,
    },
  });
  return resvg.render().asPng();
}

export interface ArticleOgOptions {
  kind: "BLOG" | "DIARY";
  date: string;
  title: string;
}

export async function renderArticleOgPng({
  kind,
  date,
  title,
}: ArticleOgOptions): Promise<Uint8Array> {
  const { fontSize, text } = getTitleStyle(title);

  const meta: OgNode = {
    type: "div",
    props: {
      style: {
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        fontSize: "20px",
        flexShrink: 0,
      },
      children: [
        {
          type: "span",
          props: {
            style: {
              fontFamily: "Inter",
              fontWeight: 500,
              letterSpacing: "0.09em",
              color: "#5C6670",
            },
            children: kind,
          },
        },
        {
          type: "span",
          props: {
            style: {
              fontFamily: "JetBrains Mono",
              fontWeight: 400,
              letterSpacing: "0.04em",
              color: "#C4CCD4",
            },
            children: "/",
          },
        },
        {
          type: "span",
          props: {
            style: {
              fontFamily: "JetBrains Mono",
              fontWeight: 400,
              letterSpacing: "0.04em",
              color: "#7A848E",
            },
            children: date,
          },
        },
      ],
    },
  };

  const body: OgNode = {
    type: "div",
    props: {
      style: {
        width: "100%",
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        display: "flex",
        alignItems: "center",
        paddingTop: "20px",
        paddingBottom: "28px",
      },
      children: {
        type: "div",
        props: {
          style: {
            width: "100%",
            fontFamily: "Zen Kaku Gothic New",
            fontSize: `${fontSize}px`,
            fontWeight: 500,
            lineHeight: 1.48,
            letterSpacing: "-0.01em",
            color: "#202427",
            wordBreak: "break-word",
          },
          children: text,
        },
      },
    },
  };

  return renderNodeToPng(buildCanvas(meta, body));
}

export async function renderDefaultOgPng(): Promise<Uint8Array> {
  const meta: OgNode = {
    type: "div",
    props: {
      style: {
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        fontSize: "20px",
        flexShrink: 0,
      },
      children: [
        {
          type: "span",
          props: {
            style: {
              fontFamily: "Inter",
              fontWeight: 500,
              letterSpacing: "0.09em",
              color: "#5C6670",
            },
            children: "BLOG",
          },
        },
        {
          type: "span",
          props: {
            style: {
              fontFamily: "JetBrains Mono",
              fontWeight: 400,
              letterSpacing: "0.04em",
              color: "#C4CCD4",
            },
            children: "/",
          },
        },
        {
          type: "span",
          props: {
            style: {
              fontFamily: "Inter",
              fontWeight: 500,
              letterSpacing: "0.09em",
              color: "#7A848E",
            },
            children: "DIARY",
          },
        },
      ],
    },
  };

  const body: OgNode = {
    type: "div",
    props: {
      style: {
        width: "100%",
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        paddingTop: "20px",
        paddingBottom: "28px",
        gap: "18px",
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              fontFamily: "Inter",
              fontSize: "64px",
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              color: "#202427",
            },
            children: "nngn.dev",
          },
        },
        {
          type: "div",
          props: {
            style: {
              fontFamily: "Zen Kaku Gothic New",
              fontSize: "28px",
              fontWeight: 500,
              lineHeight: 1.5,
              letterSpacing: "-0.01em",
              color: "#5C6670",
            },
            children: "ポートフォリオと技術メモを置く場所です。",
          },
        },
      ],
    },
  };

  return renderNodeToPng(buildCanvas(meta, body));
}
