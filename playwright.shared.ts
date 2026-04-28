import dotenv from "dotenv";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, ".env.test") });

export const FRONTEND_PORT = 5173;
export const PREFIX_PATH = process.env.VITE_PREFIX_PATH || "";
export const FRONTEND_BASE_URL = `http://localhost:${FRONTEND_PORT}${PREFIX_PATH}`;
export const API_BASE_URL = (process.env.VITE_BACK_API || "http://localhost:8085").replace(/\/?$/, "/");
