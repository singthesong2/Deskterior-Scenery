import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import products from "../src/data/products.js";
import PRODUCT_NAME_KO from "../src/data/productNamesKo.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = path.join(root, "dist");
const defaultDescription =
  "SCENERY - 책상 위 공간을 꾸미는 데스크테리어 소품 전문 쇼핑몰";
const deploymentHost =
  process.env.OG_SITE_URL ||
  (process.env.VERCEL_ENV === "production" &&
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:4173");
const origin = new URL(deploymentHost).origin;

if (process.env.VERCEL && new URL(origin).hostname === "localhost") {
  throw new Error(
    "Vercel 배포용 사이트 URL을 확인할 수 없습니다. OG_SITE_URL을 설정해 주세요.",
  );
}

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

const getImageUrl = (value, fallback) => {
  if (typeof value !== "string") return fallback;

  try {
    const url = new URL(value);

    return url.protocol === "https:" &&
      url.hostname === "i.ibb.co" &&
      !url.username &&
      !url.password &&
      !url.port
      ? url.href
      : fallback;
  } catch {
    return fallback;
  }
};

const makePage = (
  shell,
  { title, ogTitle = title, description, image, url, type = "website" },
) => {
  const e = escapeHtml;
  const meta = [
    `<meta name="description" content="${e(description)}" />`,
    `<link rel="canonical" href="${e(url)}" />`,
    `<meta property="og:locale" content="ko_KR" />`,
    `<meta property="og:site_name" content="SCENERY" />`,
    `<meta property="og:type" content="${e(type)}" />`,
    `<meta property="og:title" content="${e(ogTitle)}" />`,
    `<meta property="og:description" content="${e(description)}" />`,
    `<meta property="og:image" content="${e(image)}" />`,
    `<meta property="og:url" content="${e(url)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(ogTitle)}" />`,
    `<meta name="twitter:description" content="${e(description)}" />`,
    `<meta name="twitter:image" content="${e(image)}" />`,
  ].join("\n    ");

  const withTitle = shell.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${e(title)}</title>`,
  );

  if (!withTitle.includes("</head>"))
    throw new Error("index.html에 head 종료 태그가 없습니다.");

  return withTitle.replace("</head>", `    ${meta}\n  </head>`);
};

const shell = await readFile(path.join(dist, "index.html"), "utf8");
const ogDir = path.join(dist, "og");
await mkdir(ogDir, { recursive: true });
await copyFile(
  path.join(root, "src/assets/Hero.png"),
  path.join(ogDir, "scenery-home.png"),
);
const homeImage = new URL("/og/scenery-home.png", origin).href;
await writeFile(
  path.join(dist, "index.html"),
  makePage(shell, {
    title: "SCENERY | Deskterior Shop",
    description: defaultDescription,
    image: homeImage,
    url: `${origin}/`,
  }),
  "utf8",
);

const seenIds = new Set();

for (const product of products) {
  const id = product?.id;

  if (!Number.isSafeInteger(id) || id <= 0 || seenIds.has(id))
    throw new Error(`상품 ID가 잘못되었거나 중복되었습니다: ${id}`);

  seenIds.add(id);

  const destination = path.join(dist, "products", String(id));
  await mkdir(destination, { recursive: true });
  await writeFile(
    path.join(destination, "index.html"),
    makePage(shell, {
      title: `${product.name} | SCENERY`,
      ogTitle: PRODUCT_NAME_KO[id] ?? product.name,
      description: product.description || defaultDescription,
      image: getImageUrl(product.imageUrl, homeImage),
      url: new URL(`/products/${id}`, origin).href,
      type: "product",
    }),
    "utf8",
  );
}
