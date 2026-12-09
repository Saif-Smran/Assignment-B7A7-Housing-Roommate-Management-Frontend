import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimiter } from "@/lib/rate-limit";

const mockGenerateContent = vi.fn();

vi.mock("@google/genai", () => {
  class MockGoogleGenAI {
    models = {
      generateContent: mockGenerateContent,
    };
  }
  return { GoogleGenAI: MockGoogleGenAI };
});

import { POST, toGeminiContents } from "@/app/api/chat/route";

describe("AI Chat Route (/api/chat)", () => {
  beforeEach(() => {
    resetRateLimiter();
    mockGenerateContent.mockReset();
    process.env.GEMINI_API_KEY = "test-gemini-key";
    delete process.env.GEMINI_MODEL;

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              items: [
                {
                  id: "prop-1",
                  title: "Banani Lakeview Studio",
                  propertyType: "Apartment",
                  address: "Road 11, Banani",
                  city: "Dhaka",
                  amenities: ["WiFi", "Security"],
                  isActive: true,
                  rooms: [
                    {
                      id: "room-1",
                      roomType: "Single",
                      rentAmount: 14000,
                      isAvailable: true,
                    },
                  ],
                },
              ],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );
  });

  it("strips leading assistant messages and merges consecutive same-role turns", () => {
    const turns = toGeminiContents([
      { role: "assistant", content: "Welcome!" },
      { role: "user", content: "First question" },
      { role: "user", content: "Follow-up before reply" },
      { role: "assistant", content: "Here is an answer" },
      { role: "user", content: "Thanks!" },
    ]);

    expect(turns).toEqual([
      {
        role: "user",
        parts: [{ text: "First question\n\nFollow-up before reply" }],
      },
      { role: "model", parts: [{ text: "Here is an answer" }] },
      { role: "user", parts: [{ text: "Thanks!" }] },
    ]);
  });

  it("uses gemini-3.8-flash by default and returns reply with active catalog context", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: "To book a room, submit an application from any listing page and pay once approved.",
    });

    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.1",
      },
      body: JSON.stringify({
        messages: [
          { role: "assistant", content: "Hello!" },
          { role: "user", content: "How does booking work?" },
        ],
      }),
    });

    const res = await POST(req);
    const json = (await res.json()) as { reply?: string };

    expect(res.status).toBe(200);
    expect(json.reply).toContain("submit an application");
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    const callArg = mockGenerateContent.mock.calls[0]?.[0] as {
      model: string;
      contents: Array<{ role: string }>;
      config: { systemInstruction: string };
    };
    expect(callArg.model).toBe("gemini-3.8-flash");
    expect(callArg.contents[0]?.role).toBe("user");
    expect(callArg.config.systemInstruction).toContain(
      "Banani Lakeview Studio",
    );
  });

  it("falls back to gemini-flash-latest when primary model returns 404", async () => {
    mockGenerateContent
      .mockRejectedValueOnce(
        Object.assign(new Error("NOT_FOUND: model retired"), { status: 404 }),
      )
      .mockResolvedValueOnce({
        text: "UrbanMatch connects tenants and verified property owners in Bangladesh.",
      });

    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.2",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: "what this website is about" }],
      }),
    });

    const res = await POST(req);
    const json = (await res.json()) as { reply?: string };

    expect(res.status).toBe(200);
    expect(json.reply).toContain("UrbanMatch connects tenants");
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    expect(
      (mockGenerateContent.mock.calls[0]?.[0] as { model: string }).model,
    ).toBe("gemini-3.8-flash");
    expect(
      (mockGenerateContent.mock.calls[1]?.[0] as { model: string }).model,
    ).toBe("gemini-flash-latest");
  });
});
