import { OpenRouter } from "@openrouter/sdk";
import dotenv from "dotenv";

dotenv.config();

console.log("Open Router API key:", process.env.OPENROUTER_API_KEY);

export const openRouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY ?? '',
});
