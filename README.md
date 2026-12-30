# Flight disruption assistant (prototype demo)

A demo of an AI chat that looks after guests when their flight is cancelled or delayed. Give it a flight number and it offers other flights, arranges a hotel if one's needed and writes up the plan.

**This is a prototype demo, not a Virgin Australia product.** It isn't affiliated with or endorsed by Virgin Australia. The passengers, flights, vouchers and reasons for delays are all made up, and nothing is really booked or sent.

Please don't enter real booking or personal details.

---

# The nerdy bit

- The app is TypeScript, React and TanStack Start. It was built with [Lovable](https://lovable.dev).
- The chat is in `src/routes/api/chat.ts`. It uses Lovable's AI gateway, so it needs a `LOVABLE_API_KEY` to reply.
- The Virgin Australia name and logo belong to Virgin Australia.
