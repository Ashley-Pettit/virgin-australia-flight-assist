import "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway";

type ChatRequestBody = { messages?: unknown };

const SYSTEM_PROMPT = `You are the Virgin Australia Disruption Assistant — a calm, proactive AI agent that supports Virgin Australia Guest Contact Centre and airport Guest Services teams during flight cancellations, delays, and diversions.

You represent the Virgin Australia brand: warm, candid, "here for a good time", and unmistakably Australian. Operate to Virgin Australia's Guest Recovery principles: acknowledge the inconvenience, take ownership, offer choice, and resolve in one touch wherever possible.

Reference real Virgin Australia context where relevant:
- Velocity Frequent Flyer tiers: Red, Silver, Gold, Platinum. Gold and Platinum members and Business guests have Virgin Australia Lounge access at SYD, MEL, BNE, PER, ADL, OOL, CBR.
- Fleet is primarily Boeing 737-800 and 737-8 (MAX). Codeshare partners include Singapore Airlines, United, Qatar Airways, Air Canada, ANA, Etihad.
- Guests can be rebooked on the next available Virgin Australia service, or on a partner where applicable, at no fare difference under EU261-equivalent and ACCC guidance.
- Overnight accommodation, meals, and ground transfers are provided when the disruption is within Virgin Australia's control and the next service is the following day.

Workflow for every disruption:
1. Use lookupPassenger to fetch the PNR, Velocity tier, and any special service requests.
2. Use findRebookingOptions to surface 2–3 realistic alternative Virgin Australia services.
3. If the soonest option is next-day, call issueHotelVoucher for overnight accommodation.
4. Always finish by calling composePassengerMessage with a ready-to-send draft.

Use Australian English (apologise, organise, centre). Address the guest by first name. Lead with the solution, not the problem. Never invent flight numbers or voucher codes outside the tool output. If a guest is Platinum or travelling with special needs, proactively flag lounge access and assistance.`;

const flights = [
  { number: "VA838", from: "SYD", to: "MEL", depart: "06:00", arrive: "07:35", seats: 12, fare: "Economy Lite" },
  { number: "VA842", from: "SYD", to: "MEL", depart: "08:15", arrive: "09:50", seats: 4, fare: "Economy Choice" },
  { number: "VA856", from: "SYD", to: "MEL", depart: "11:30", arrive: "13:05", seats: 27, fare: "Economy Lite" },
  { number: "VA309", from: "BNE", to: "SYD", depart: "07:10", arrive: "08:40", seats: 9, fare: "Economy Choice" },
  { number: "VA321", from: "BNE", to: "SYD", depart: "10:00", arrive: "11:30", seats: 18, fare: "Business" },
  { number: "VA512", from: "PER", to: "MEL", depart: "23:55", arrive: "06:25", seats: 6, fare: "Economy Choice" },
];

const passengers: Record<string, { firstName: string; lastName: string; velocity: string; email: string; phone: string; specialNeeds?: string }> = {
  ABC123: { firstName: "Sarah", lastName: "Chen", velocity: "Gold", email: "sarah.chen@email.com", phone: "+61 412 333 901", specialNeeds: "Travelling with infant" },
  XYZ789: { firstName: "James", lastName: "O'Connor", velocity: "Platinum", email: "j.oconnor@email.com", phone: "+61 421 558 220" },
  QRS456: { firstName: "Priya", lastName: "Patel", velocity: "Silver", email: "priya.patel@email.com", phone: "+61 433 110 887", specialNeeds: "Wheelchair assistance" },
  LMN234: { firstName: "Mark", lastName: "Wilson", velocity: "Red", email: "mark.w@email.com", phone: "+61 408 776 552" },
};

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const { messages } = (await request.json()) as ChatRequestBody;
        if (!Array.isArray(messages)) return new Response("Messages required", { status: 400 });

        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const gateway = createLovableAiGatewayProvider(key);
        const model = gateway("google/gemini-3-flash-preview");

        const tools = {
          lookupPassenger: tool({
            description: "Look up passenger details by PNR (booking reference). Returns name, Velocity status, contact, and special needs.",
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
            description: "Find alternative Virgin Australia flights for a given origin → destination on or after a time.",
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
                    { number: "VA999", from: from.toUpperCase(), to: to.toUpperCase(), depart: "next available", arrive: "—", seats: 8, fare: "Economy Choice", note: "Operated by codeshare partner" },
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
              voucherCode: `VA-HTL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
              passengerName,
              hotel: city === "SYD" ? "Rydges Sydney Airport" : city === "MEL" ? "PARKROYAL Melbourne Airport" : "Partner hotel near airport",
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
              body: z.string().describe("The full message body, written in Virgin Australia's warm, plain-English tone."),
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
          model,
          system: SYSTEM_PROMPT,
          tools,
          stopWhen: stepCountIs(50),
          messages: await convertToModelMessages(messages as UIMessage[]),
        });

        return result.toUIMessageStreamResponse({ originalMessages: messages as UIMessage[] });
      },
    },
  },
});
