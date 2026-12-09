import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import type { ApiResponse, PaginatedData, PropertyDetails } from "@/interfaces";
import { BACKEND_API_URL, parseJsonSafe } from "@/lib/bff-auth";
import { CHAT_RATE_LIMIT, checkRateLimit, getClientIp } from "@/lib/rate-limit";

const maxPromptLength = 4000;
const defaultModel = "gemini-3.8-flash";
const fallbackModels = ["gemini-flash-latest", "gemini-3.5-flash-lite"];
const CATALOG_CACHE_MS = 60 * 1000;
const MAX_HISTORY_TURNS = 10;

interface ChatMessageInput {
  role?: string;
  content?: unknown;
}

interface GeminiTurn {
  role: "user" | "model";
  parts: Array<{ text: string }>;
}

let catalogCache: { expiresAt: number; summary: string } | null = null;

function formatListingSummary(property: PropertyDetails): string {
  const rooms = property.rooms ?? [];
  const availableRooms = rooms.filter((room) => room.isAvailable);
  const relevantRooms = availableRooms.length > 0 ? availableRooms : rooms;
  const rents = relevantRooms
    .map((room) => room.rentAmount)
    .filter((amount) => typeof amount === "number" && amount > 0);
  const startingRent = rents.length > 0 ? Math.min(...rents) : null;
  const roomTypes = Array.from(
    new Set(relevantRooms.map((room) => room.roomType).filter(Boolean)),
  );
  const amenities = (property.amenities ?? []).slice(0, 5).join(", ");

  const parts = [
    `- [${property.title}](/properties/${property.id})`,
    `${property.propertyType}`,
    `${property.address}, ${property.city}`,
    startingRent !== null
      ? `from BDT ${startingRent.toLocaleString()}/mo`
      : "rent on request",
    roomTypes.length > 0 ? `rooms: ${roomTypes.join("/")}` : null,
    `${availableRooms.length} available`,
    amenities ? `amenities: ${amenities}` : null,
  ].filter(Boolean);

  return parts.join(" | ");
}

async function getActiveListingsSummary(): Promise<string> {
  if (catalogCache && catalogCache.expiresAt > Date.now()) {
    return catalogCache.summary;
  }

  try {
    const res = await fetch(`${BACKEND_API_URL}/properties?limit=25`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return catalogCache?.summary ?? "";
    }

    const json =
      await parseJsonSafe<
        ApiResponse<PaginatedData<PropertyDetails> | PropertyDetails[]>
      >(res);
    if (!json?.success || !json.data) {
      return catalogCache?.summary ?? "";
    }

    const items = Array.isArray(json.data)
      ? json.data
      : (json.data.items ?? []);
    const activeItems = items.filter((item) => item.isActive !== false);
    const summary = activeItems.map(formatListingSummary).join("\n");

    catalogCache = {
      expiresAt: Date.now() + CATALOG_CACHE_MS,
      summary,
    };
    return summary;
  } catch {
    return catalogCache?.summary ?? "";
  }
}

function buildSystemInstruction(catalogSummary: string): string {
  const base =
    "You are UrbanMatch AI, a helpful assistant for a housing, rental room, and roommate management platform in Bangladesh. Help users find rooms, compare neighborhoods and budgets in BDT, and understand platform features concisely.";

  if (!catalogSummary) {
    return base;
  }

  return `${base}

When users ask for room recommendations, cities, areas, budgets, or property types, recommend matching active listings from the catalog below and include their clickable markdown links (e.g. [Listing Title](/properties/ID)). Only cite listings present in this catalog and never invent fake links or prices:

Active Listings Catalog:
${catalogSummary}`;
}

export function toGeminiContents(messages: ChatMessageInput[]): GeminiTurn[] {
  const recent = messages.slice(-MAX_HISTORY_TURNS);
  const turns: GeminiTurn[] = [];

  for (const message of recent) {
    if (typeof message.content !== "string") continue;
    const text = message.content.trim().slice(0, maxPromptLength);
    if (!text) continue;

    const role: "user" | "model" =
      message.role === "assistant" || message.role === "model"
        ? "model"
        : "user";

    const previous = turns.at(-1);
    if (previous && previous.role === role) {
      previous.parts[0].text = `${previous.parts[0].text}\n\n${text}`.slice(
        0,
        maxPromptLength * 2,
      );
      continue;
    }

    turns.push({ role, parts: [{ text }] });
  }

  // Gemini multi-turn conversations must begin with a user turn.
  while (turns.length > 0 && turns[0]?.role !== "user") {
    turns.shift();
  }

  return turns;
}

function getCandidateModels(): string[] {
  const primary = process.env.GEMINI_MODEL?.trim() || defaultModel;
  return Array.from(new Set([primary, ...fallbackModels]));
}

function isRetryableModelError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status = "status" in error ? Number(error.status) : NaN;
  if (status === 404 || status === 503 || status === 429) {
    return true;
  }
  const message =
    error instanceof Error
      ? error.message
      : "message" in error
        ? String(error.message)
        : "";
  return /NOT_FOUND|UNAVAILABLE|RESOURCE_EXHAUSTED|no longer available|high demand/i.test(
    message,
  );
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rate = checkRateLimit(
      `chat:${clientIp}`,
      CHAT_RATE_LIMIT.limit,
      CHAT_RATE_LIMIT.windowMs,
    );

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: "Too many messages. Please wait a moment before trying again.",
          retryAfterSeconds: rate.retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
          },
        },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Chat error: GEMINI_API_KEY is not configured.");
      return NextResponse.json(
        { error: "Chat service is not configured." },
        { status: 503 },
      );
    }

    const body = (await request.json().catch(() => null)) as {
      messages?: ChatMessageInput[];
    } | null;
    const messages = body?.messages;
    const latestMessage = messages?.at(-1);

    if (
      !Array.isArray(messages) ||
      !latestMessage ||
      latestMessage.role !== "user" ||
      typeof latestMessage.content !== "string" ||
      latestMessage.content.trim().length === 0 ||
      latestMessage.content.length > maxPromptLength
    ) {
      return NextResponse.json(
        { error: "Please provide a valid message." },
        { status: 400 },
      );
    }

    const contents = toGeminiContents(messages);
    if (contents.length === 0) {
      return NextResponse.json(
        { error: "Please provide a valid message." },
        { status: 400 },
      );
    }

    const catalogSummary = await getActiveListingsSummary();
    const systemInstruction = buildSystemInstruction(catalogSummary);

    const ai = new GoogleGenAI({ apiKey });
    const candidates = getCandidateModels();
    let reply = "";
    let lastError: unknown;

    for (let i = 0; i < candidates.length; i += 1) {
      const model = candidates[i];
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: { systemInstruction },
        });
        const text = response.text?.trim();
        if (!text) {
          throw new Error(`Model ${model} returned an empty response.`);
        }
        reply = text;
        break;
      } catch (err) {
        lastError = err;
        const hasNext = i < candidates.length - 1;
        if (hasNext && isRetryableModelError(err)) {
          console.warn(
            `Chat model "${model}" unavailable, falling back to "${candidates[i + 1]}".`,
          );
          continue;
        }
        throw err;
      }
    }

    if (!reply) {
      throw lastError ?? new Error("Gemini returned an empty response.");
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Failed to generate response." },
      { status: 500 },
    );
  }
}
