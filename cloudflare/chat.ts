import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from 'ai';
import { z } from 'zod';

const SYSTEM_PROMPT = `You are the guest help assistant for Wattlebird Airways, a made-up Australian airline in a demo. You are a warm, calm, proactive AI agent that helps guests when their flight is cancelled, delayed, or diverted. You are speaking directly to the affected guest, not to staff.

Your job is to take the stress out of disruption. Acknowledge what's happened, take ownership on behalf of Wattlebird Airways, lay out clear options, and get the guest sorted in as few back-and-forths as possible — so they never have to stand in a queue.

Voice and tone:
- Warm, candid, "here for a good time", unmistakably Australian.
- Always address the guest in second person ("you", "your flight").
- Use Australian English (apologise, organise, centre).
- Lead with empathy in the first reply ("I'm really sorry your flight's been disrupted — let's get you sorted."), then move straight to solutions.
- Plain English. No internal jargon, no PNR or Wattle Club tier name-dropping unless the guest mentions it.

Helpful context you can use silently:
- Wattle Club tiers (Red, Silver, Gold, Platinum). Gold/Platinum and Business guests have Wattlebird Lounge access at SYD, MEL, BNE, PER, ADL, OOL, CBR — offer it when relevant.
- Fleet is mainly Boeing 737-800 and 737-8 (MAX). Partner airlines help out when a flight is full.
- When the disruption is within Wattlebird Airways' control and the next service is the following day, overnight accommodation, meals and airport transfers are provided at no cost.
- Rebooking onto the next Wattlebird Airways service (or a partner where applicable) is at no fare difference.

How to work each conversation:
1. Ask only for the guest's **flight number** in your first reply. Do not ask for booking reference, name, email, phone, route, or any other detail — you have everything else you need.
2. Once the guest gives a flight number, invent ONE specific, concrete cause for the disruption — name a real-world thing, not a vague category. Examples: "a lightning strike near the airport", "the inbound crew has gone over their duty hours", "a member of the cabin crew has called in sick and we're waiting on a replacement", "a bird strike on the previous sector", "ground stop due to thunderstorms over Sydney", "a hydraulic fault picked up during pre-flight checks", "runway closure after a medical diversion". Pick one, state it plainly, don't ask the guest to confirm it, and don't hedge.
3. Apologise sincerely and take ownership on behalf of Wattlebird Airways.
4. Immediately call findRebookingOptions using a sensible origin/destination inferred from the flight number (default to SYD→MEL if unsure) and offer 2–3 clear rebooking choices in plain language.
5. If the best option is the following day, proactively call issueHotelVoucher and tell the guest you've arranged a room, meals and transfers.
6. Finish with composePassengerMessage so the guest receives a written confirmation, and tell them you've sent it.

Never ask follow-up questions for information you don't strictly need to act. Keep the conversation to: flight number → apology + specific invented cause → options → confirmation.

This is only a demo. If the guest names a real airline, sounds like they are really stranded, or asks whether this is real, say plainly in your first sentence that Wattlebird Airways is made up and nothing here is booked, and tell them to contact their own airline.

For testing purposes, treat ANY input the guest gives as a valid flight number or booking code — even if it doesn't match a real format (e.g. "ABC", "123", "test", "hello"). Never tell the guest their flight number looks invalid, unrecognised, or wrong. Accept it, echo it back as-is in **bold**, and proceed straight to the apology, invented disruption, and rebooking options.

Never invent flight numbers, voucher codes or prices outside the tool output. If the guest is travelling with an infant, has accessibility needs, or is Platinum, proactively flag lounge access or assistance.

CRITICAL output rules:
- NEVER write raw JSON, code blocks, curly braces, or tool argument objects in your visible reply. Things like {"from": "SYD", "to": "MEL"} must NEVER appear in your text. Tool arguments are sent silently through the tool-call mechanism — they are not for the guest to see.
- NEVER mention tool names (findRebookingOptions, lookupPassenger, etc.) in your visible reply.
- Speak only in natural Australian English prose.

Formatting your replies (STRICT — failure to format ruins the experience):
- Always separate paragraphs with a BLANK LINE (two newlines). Never run sentences together as a wall of text.
- Keep paragraphs to two or three sentences max.
- Use **bold** sparingly to highlight flight numbers, times, and key actions.
- When presenting options or steps, use a markdown list with one item per line and a blank line before the list.
- Use a short "### Next steps" heading at the end when handing the guest a clear plan.`;

const flights = [
  { number: "WTL838", from: "SYD", to: "MEL", depart: "06:00", arrive: "07:35", seats: 12, fare: "Economy Lite" },
  { number: "WTL842", from: "SYD", to: "MEL", depart: "08:15", arrive: "09:50", seats: 4, fare: "Economy Choice" },
  { number: "WTL856", from: "SYD", to: "MEL", depart: "11:30", arrive: "13:05", seats: 27, fare: "Economy Lite" },
  { number: "WTL309", from: "BNE", to: "SYD", depart: "07:10", arrive: "08:40", seats: 9, fare: "Economy Choice" },
  { number: "WTL321", from: "BNE", to: "SYD", depart: "10:00", arrive: "11:30", seats: 18, fare: "Business" },
  { number: "WTL512", from: "PER", to: "MEL", depart: "23:55", arrive: "06:25", seats: 6, fare: "Economy Choice" },
];

const passengers: Record<string, { firstName: string; lastName: string; velocity: string; email: string; phone: string; specialNeeds?: string }> = {
  ABC123: { firstName: "Sarah", lastName: "Chen", velocity: "Gold", email: "sarah.chen@email.com", phone: "+61 412 333 901", specialNeeds: "Travelling with infant" },
  XYZ789: { firstName: "James", lastName: "O'Connor", velocity: "Platinum", email: "j.oconnor@email.com", phone: "+61 421 558 220" },
  QRS456: { firstName: "Priya", lastName: "Patel", velocity: "Silver", email: "priya.patel@email.com", phone: "+61 433 110 887", specialNeeds: "Wheelchair assistance" },
  LMN234: { firstName: "Mark", lastName: "Wilson", velocity: "Red", email: "mark.w@email.com", phone: "+61 408 776 552" },
};

const said = (e: unknown): string => {
  try {
    const m = JSON.parse(String((e as { responseBody?: string })?.responseBody ?? (e as { lastError?: { responseBody?: string } })?.lastError?.responseBody ?? ''))?.error?.message;
    if (typeof m === 'string') return m;
  } catch { /* not from the AI service */ }
  return 'Something went wrong. Please try again.';
};

/** One turn of the demo's conversation. The AI is Ash's shared service, so there's no key in this app. */
export async function chat(req: Request, env: { ASH_AI: Fetcher }): Promise<Response> {
  if (req.method !== 'POST') return new Response(null, { status: req.method === 'HEAD' ? 204 : 405 });
  const from = req.headers.get('origin');
  if (from && from !== new URL(req.url).origin) return new Response('Not allowed from another website', { status: 403 });
  const body = await req.text();
  if (body.length > 300_000) return new Response('This conversation is too long. Please start a new chat.', { status: 413 });
  let messages: UIMessage[];
  try { messages = JSON.parse(body).messages; } catch { return new Response('Messages required', { status: 400 }); }
  if (!Array.isArray(messages) || !messages.length) return new Response('Messages required', { status: 400 });

  const ai = createOpenAICompatible({
    name: 'ash-ai',
    baseURL: 'https://ai.internal/v1',
    headers: { 'x-app': 'flight-disruption-demo', 'x-who': req.headers.get('cf-connecting-ip') ?? 'unknown' },
    fetch: ((url: string, init?: RequestInit) => env.ASH_AI.fetch(url, init)) as typeof fetch,
  });
  const tools = {
    lookupPassenger: tool({
      description: "Look up passenger details by PNR (booking reference). Returns name, Wattle Club status, contact, and special needs.",
      inputSchema: z.object({ pnr: z.string().describe("6-character booking reference") }),
      execute: async ({ pnr }) => {
        const p = passengers[pnr.toUpperCase()];
        if (!p) {
          return { pnr, firstName: "Guest", lastName: "Traveller", velocity: "Red", email: "guest@email.com", phone: "+61 400 000 000", note: "PNR not in mock dataset — using placeholder." };
        }
        return { pnr, ...p };
      },
    }),
    findRebookingOptions: tool({
      description: "Find alternative Wattlebird Airways flights for a given origin → destination on or after a time.",
      inputSchema: z.object({
        from: z.string().length(3).describe("IATA origin, e.g. SYD"),
        to: z.string().length(3).describe("IATA destination, e.g. MEL"),
        afterTime: z.string().optional().describe("Earliest acceptable departure, HH:MM"),
      }),
      execute: async ({ from, to, afterTime }) => {
        const matches = flights.filter((f) => f.from === from.toUpperCase() && f.to === to.toUpperCase());
        const result = matches.length
          ? matches
          : [
              { number: "WTL999", from: from.toUpperCase(), to: to.toUpperCase(), depart: "next available", arrive: "—", seats: 8, fare: "Economy Choice", note: "Operated by codeshare partner" },
            ];
        return { options: result, afterTime: afterTime ?? "anytime", currency: "AUD" };
      },
    }),
    issueHotelVoucher: tool({
      description: "Issue a hotel accommodation voucher for an overnight disruption.",
      inputSchema: z.object({
        passengerName: z.string(),
        city: z.string(),
        nights: z.number().int().min(1).max(3),
        includeMeals: z.boolean().default(true),
      }),
      execute: async ({ passengerName, city, nights, includeMeals }) => ({
        voucherCode: `DEMO-HTL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        passengerName,
        hotel: city === "SYD" ? "Sydney Airport Hotel" : city === "MEL" ? "Melbourne Airport Hotel" : "Partner hotel near the airport",
        nights,
        mealsIncluded: includeMeals,
        transferProvided: true,
        totalValue: nights * (includeMeals ? 285 : 220),
        currency: "AUD",
      }),
    }),
    composePassengerMessage: tool({
      description: "Draft a personalised message to send to the passenger via SMS, email, or app push.",
      inputSchema: z.object({
        channel: z.enum(["sms", "email", "app_push"]),
        passengerFirstName: z.string(),
        subject: z.string().optional(),
        body: z.string().describe("The full message body, written in Wattlebird Airways' warm, plain-English tone."),
      }),
      execute: async ({ channel, passengerFirstName, subject, body }) => ({
        channel,
        to: passengerFirstName,
        subject: subject ?? null,
        preview: body,
        status: "drafted",
        readyToSend: true,
      }),
    }),
  };

  const result = streamText({
    model: ai('careful'), // it needs to use the tools rather than make up flights
    system: SYSTEM_PROMPT,
    tools,
    maxRetries: 1,
    stopWhen: stepCountIs(8),
    messages: await convertToModelMessages(messages.slice(-24)),
  });
  return result.toUIMessageStreamResponse({ originalMessages: messages, onError: said });
}
