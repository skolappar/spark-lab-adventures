import { createOpenAI } from "npm:@ai-sdk/openai";
import { streamText } from "npm:ai";
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayRunId } from "../_shared/run-id.ts";

import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const cors = {
  ...corsHeaders,
  "Access-Control-Allow-Headers": `${corsHeaders["Access-Control-Allow-Headers"]}, x-lovable-aig-run-id`,
  "Access-Control-Expose-Headers": "X-Lovable-AIG-Run-ID",
};
const Body = z.object({ description: z.string().trim().min(3).max(1000), stats: z.string().max(300).optional() });
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const INSTRUCTIONS = `Du är "Professor Nova", en varm och entusiastisk rymdfysiklärare för barn 8–15 år i appen Gravity Lab (en 2D-gravitationssimulator med stjärnor, planeter, asteroider och kometer; man drar för att skjuta iväg objekt, längre drag = högre fart; objekt som krockar smälter ihop).
Barnet beskriver vad som händer i sin simulering. Svara på svenska, enkelt och peppigt, max ca 180 ord, i exakt detta format:
## Vad händer?
(förklara fysiken – gravitation, fart, omloppsbanor, Newton/Kepler – med vardagliga liknelser)
## Testa detta!
(ett konkret experiment i Gravity Lab med numrerade steg och en fråga: "Vad tror du händer?")
## Visste du?
(en kort häftig fakta om riktiga rymden)
Om beskrivningen inte handlar om simuleringen, styr vänligt tillbaka till rymdfysik.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response('ok', { headers: cors });
  try {
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Skriv en beskrivning (3–1000 tecken).", fields: parsed.error.flatten().fieldErrors }, 400);
    const { description, stats } = parsed.data;
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI är inte konfigurerat." }, 500);

    const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(req));
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });
    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      instructions: INSTRUCTIONS,
      messages: [{ role: "user", content: `Min simulering just nu: ${String(stats ?? "okänt").slice(0, 300)}\n\nSå här beskriver jag det: ${description}` }],
      abortSignal: req.signal,
      providerOptions: {
        openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] },
      },
    } as any);
    const text = await result.text;
    const runId = runIdFetch.getRunId();
    const headers = runId ? { "X-Lovable-AIG-Run-ID": runId } : {};
    if (!text.trim()) return json({ error: "Professor Nova hade inget svar just nu." }, 502);
    return new Response(JSON.stringify({ text }), { headers: { ...cors, ...headers, "Content-Type": "application/json" } });
  } catch (e: any) {
    const status = e?.statusCode ?? e?.lastError?.statusCode ?? 500;
    if (req.signal.aborted) return json({ error: "Avbrutet" }, 499);
    if (status === 429) return json({ error: "För många frågor just nu – vänta en stund och försök igen." }, 429);
    if (status === 402) return json({ error: "AI-krediterna är slut. Fyll på under Settings → Plans & credits." }, 402);
    if (status === 403) return json({ error: "AI-tjänsten nekade förfrågan." }, 403);
    console.error(e);
    return json({ error: "Något gick fel med AI-förklaringen." }, status >= 400 && status < 600 ? status : 500);
  }
});
