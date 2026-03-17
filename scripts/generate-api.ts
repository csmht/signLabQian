import { createHash, randomUUID } from "node:crypto";
import { createClient, type UserConfig } from "@hey-api/openapi-ts";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { extname, relative, resolve } from "node:path";
import { build, loadEnv } from "vite";
import vueRouter from "unplugin-vue-router/vite";

const PROJECT_ROOT = resolve("./");
const API_OUTPUT_DIR = resolve("./src/core/api/generated");
const ROUTES_FOLDER = resolve("./src/pages");
const ROUTE_TYPES_FILE = resolve("./typed-router.d.ts");
const CACHE_DIR = resolve("./node_modules/.cache/generate-api");
const CACHE_VERSION = 2;
const ROUTE_EXTENSIONS = [".page.vue"] as const;
const API_PLUGINS = [
  "@hey-api/typescript",
  "@hey-api/sdk",
  "@hey-api/client-axios",
] as const;
const CLI_ARGS = new Set(process.argv.slice(2));
const FORCE_REGENERATE = CLI_ARGS.has("-f") || CLI_ARGS.has("--force");
const ENV_MODE = process.env.MODE || process.env.NODE_ENV || "production";
const ENV = loadEnv(ENV_MODE, PROJECT_ROOT, "");

type CacheKind = "api" | "routes";

interface CacheRecord {
  version: number;
  key: string;
  generatedAt: string;
}

interface ApiGenerationInput {
  cacheKey: string;
  generatorInput: UserConfig["input"];
}

function normalizePath(filePath: string) {
  return relative(PROJECT_ROOT, filePath).replace(/\\/g, "/");
}

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

function createHasher(seed: string) {
  const hasher = createHash("sha256");
  hasher.update(`version:${CACHE_VERSION}\n`);
  hasher.update(`${seed}\n`);
  return hasher;
}

function getCachePath(kind: CacheKind) {
  return resolve(CACHE_DIR, `${kind}.json`);
}

function readCache(kind: CacheKind): CacheRecord | null {
  const cachePath = getCachePath(kind);

  if (!existsSync(cachePath)) {
    return null;
  }

  try {
    const cache = JSON.parse(readFileSync(cachePath, "utf-8")) as CacheRecord;

    if (cache.version !== CACHE_VERSION || typeof cache.key !== "string") {
      return null;
    }

    return cache;
  } catch {
    return null;
  }
}

function writeCache(kind: CacheKind, key: string) {
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(
    getCachePath(kind),
    JSON.stringify(
      {
        version: CACHE_VERSION,
        key,
        generatedAt: new Date().toISOString(),
      } satisfies CacheRecord,
      null,
      2,
    ),
    "utf-8",
  );
}

function hasGeneratedApiOutput(outputDir: string) {
  return existsSync(outputDir) && readdirSync(outputDir).length > 0;
}

function hasGeneratedRouteOutput(outputFile: string) {
  return existsSync(outputFile);
}

function readTextIfExists(filePath: string) {
  return existsSync(filePath) ? readFileSync(filePath, "utf-8") : null;
}

function collectFiles(dir: string, extension: string, files: string[] = []) {
  if (!existsSync(dir)) {
    return files;
  }

  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  for (const entry of entries) {
    const fullPath = resolve(dir, entry.name);

    if (entry.isDirectory()) {
      collectFiles(fullPath, extension, files);
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(extension)) {
      files.push(fullPath);
    }
  }

  return files;
}

function createTempFile(prefix: string, extension: string, content: string) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const tempFilePath = resolve(
    CACHE_DIR,
    `${prefix}-${process.pid}-${Date.now()}-${randomUUID()}${extension}`,
  );

  writeFileSync(tempFilePath, content, "utf-8");
  return tempFilePath;
}

function inferSpecFileExtension(
  openApiUrl: string,
  contentType: string | null,
  content: string,
) {
  const urlExtension = extname(new URL(openApiUrl).pathname).toLowerCase();

  if (urlExtension === ".json" || urlExtension === ".yaml" || urlExtension === ".yml") {
    return urlExtension;
  }

  const normalizedContentType = contentType?.toLowerCase() || "";

  if (normalizedContentType.includes("yaml") || normalizedContentType.includes("yml")) {
    return ".yaml";
  }

  if (normalizedContentType.includes("json")) {
    return ".json";
  }

  const trimmedContent = content.trimStart();
  return trimmedContent.startsWith("{") || trimmedContent.startsWith("[")
    ? ".json"
    : ".yaml";
}

function writeCachedRemoteSpec(
  openApiUrl: string,
  cacheKey: string,
  contentType: string | null,
  content: string,
) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const specPath = resolve(
    CACHE_DIR,
    `openapi-spec-${cacheKey}${inferSpecFileExtension(openApiUrl, contentType, content)}`,
  );

  writeFileSync(specPath, content, "utf-8");
  return specPath;
}

function getApiCacheKey(openApiUrl: string) {
  const hasher = createHasher("kind:api");
  hasher.update(
    JSON.stringify({
      outputDir: normalizePath(API_OUTPUT_DIR),
      plugins: API_PLUGINS,
    }),
  );
  hasher.update("\n");
  hasher.update(`openApiUrl:${openApiUrl}\n`);
  return hasher;
}

async function resolveApiGenerationInput(openApiUrl: string): Promise<ApiGenerationInput> {
  const hasher = getApiCacheKey(openApiUrl);

  if (isHttpUrl(openApiUrl)) {
    const response = await fetch(openApiUrl);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch OpenAPI spec from ${openApiUrl}: ${response.status} ${response.statusText}`,
      );
    }

    const content = await response.text();
    hasher.update("source:url\n");
    hasher.update(content);

    const cacheKey = hasher.digest("hex");
    const generatorInput = writeCachedRemoteSpec(
      openApiUrl,
      cacheKey,
      response.headers.get("content-type"),
      content,
    );

    return {
      cacheKey,
      generatorInput,
    };
  }

  const resolvedInput = resolve(openApiUrl);
  hasher.update(`source:file\n${normalizePath(resolvedInput)}\n`);

  if (existsSync(resolvedInput)) {
    hasher.update(readFileSync(resolvedInput));
  } else {
    hasher.update(`missing:${openApiUrl}\n`);
  }

  return {
    cacheKey: hasher.digest("hex"),
    generatorInput: resolvedInput,
  };
}

function createRouteCacheKey() {
  const hasher = createHasher("kind:routes");
  const routeFiles = collectFiles(ROUTES_FOLDER, ROUTE_EXTENSIONS[0]);

  hasher.update(
    JSON.stringify({
      routesFolder: normalizePath(ROUTES_FOLDER),
      routeTypesFile: normalizePath(ROUTE_TYPES_FILE),
      extensions: ROUTE_EXTENSIONS,
    }),
  );
  hasher.update("\n");

  for (const filePath of routeFiles) {
    hasher.update(`file:${normalizePath(filePath)}\n`);
    hasher.update(readFileSync(filePath));
    hasher.update("\n");
  }

  return hasher.digest("hex");
}

async function generateApi() {
  const openApiUrl =
    process.env.VITE_OPENAPI_URL || ENV.VITE_OPENAPI_URL || "./openapi.json";
  const { cacheKey, generatorInput } = await resolveApiGenerationInput(openApiUrl);
  const cache = FORCE_REGENERATE ? null : readCache("api");

  console.log("Generating API client...");
  console.log("  OpenAPI URL:", openApiUrl);
  console.log("  Output dir:", API_OUTPUT_DIR);
  if (FORCE_REGENERATE) {
    console.log("  Force regenerate enabled, ignoring API cache");
  }

  if (cache?.key === cacheKey && hasGeneratedApiOutput(API_OUTPUT_DIR)) {
    console.log("  API cache hit, skipped generation");
    return;
  }

  console.log("  API cache miss, regenerating");

  rmSync(API_OUTPUT_DIR, { recursive: true, force: true });
  console.log("  Cleaned old files");

  await createClient({
    input: generatorInput,
    output: API_OUTPUT_DIR,
    plugins: API_PLUGINS,
  });

  writeCache("api", cacheKey);
  console.log("API client generated successfully!");
}

async function generateRouteTypes() {
  const cacheKey = createRouteCacheKey();
  const cache = FORCE_REGENERATE ? null : readCache("routes");
  const routeTypesBefore = readTextIfExists(ROUTE_TYPES_FILE);

  console.log("Generating route types...");
  if (FORCE_REGENERATE) {
    console.log("  Force regenerate enabled, ignoring route cache");
  }

  if (cache?.key === cacheKey && hasGeneratedRouteOutput(ROUTE_TYPES_FILE)) {
    console.log("  Route cache hit, skipped generation");
    return;
  }

  console.log("  Route cache miss, regenerating");

  const tempEntry = createTempFile(
    "route-entry",
    ".ts",
    "// Temporary entry for route type generation\n",
  );

  try {
    await build({
      root: PROJECT_ROOT,
      plugins: [
        vueRouter({
          routesFolder: ROUTES_FOLDER,
          extensions: [...ROUTE_EXTENSIONS],
          dts: ROUTE_TYPES_FILE,
        }),
      ],
      build: {
        write: false,
        rollupOptions: {
          input: tempEntry,
        },
      },
      configFile: false,
      logLevel: "silent",
    });
  } catch (error) {
    const routeTypesAfter = readTextIfExists(ROUTE_TYPES_FILE);

    if (routeTypesAfter !== null && routeTypesAfter !== routeTypesBefore) {
      writeCache("routes", cacheKey);
      console.log("  Route types updated before build error surfaced");
      return;
    }

    throw error;
  } finally {
    try {
      unlinkSync(tempEntry);
    } catch {
      // Ignore cleanup errors for temp files.
    }
  }

  writeCache("routes", cacheKey);
  console.log("  Route types generated");
}

async function main() {
  await generateApi();
  await generateRouteTypes();
  console.log("\nAll types generated successfully!");
}

main().catch((error) => {
  console.error("Failed to generate types:", error);
  process.exit(1);
});
