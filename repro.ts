import { once } from "node:events";
import { serve } from "@hono/node-server";
import { build } from "astro";
import { Hono, type Handler } from "hono";
import sharp from "sharp";

const shortImage = "/shortimage.png";
const longImage = `/${"a".repeat(241)}.png`;

const png = await sharp({
  create: { width: 16, height: 16, channels: 3, background: "#F041FF" },
}).png().toBuffer();

const bytes = new Uint8Array(png);

const app = new Hono();

const serveImage: Handler = (context) =>
  context.body(bytes, 200, {
    "Content-Type": "image/png",
    "Cache-Control": "public, max-age=3600",
  });

app.get(shortImage, serveImage);
app.get(longImage, serveImage);

const server = serve({ fetch: app.fetch, hostname: "127.0.0.1", port: 0 });

try {
  await once(server, "listening");
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("Expected the image server to listen on a TCP port");
  }

  const imagePath = process.argv.includes("--short") ? shortImage : longImage;
  process.env.REPRO_IMAGE_URL = `http://127.0.0.1:${address.port}${imagePath}`;
  await build({});
} finally {
  server.close();
}
