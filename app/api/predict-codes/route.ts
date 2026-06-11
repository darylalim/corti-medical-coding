import { CortiClient, CortiError } from "@corti/sdk";
import { isCodingSystemValue } from "@/lib/coding-systems";

// Constructed lazily: with a partially filled .env (one credential missing
// entirely) the SDK constructor itself throws, which at module scope would
// bypass the friendly credentials guard below.
let client: CortiClient | undefined;

function getClient(): CortiClient {
  client ??= new CortiClient({
    environment: process.env.CORTI_ENVIRONMENT ?? "eu",
    tenantName: process.env.CORTI_TENANT_NAME!,
    auth: {
      clientId: process.env.CORTI_CLIENT_ID!,
      clientSecret: process.env.CORTI_CLIENT_SECRET!,
    },
  });
  return client;
}

function credentialsUnconfigured(): boolean {
  const values = [
    process.env.CORTI_TENANT_NAME,
    process.env.CORTI_CLIENT_ID,
    process.env.CORTI_CLIENT_SECRET,
  ];
  return values.some((v) => !v || v.endsWith("_here"));
}

export async function POST(req: Request) {
  if (credentialsUnconfigured()) {
    return Response.json(
      { error: "Corti credentials are not configured. Copy them from https://console.corti.app into .env and restart the dev server." },
      { status: 500 },
    );
  }

  const body: unknown = await req.json().catch(() => null);
  const { text, system } = (body ?? {}) as { text?: unknown; system?: unknown };

  if (typeof text !== "string" || text.trim().length === 0) {
    return Response.json({ error: "No clinical text provided." }, { status: 400 });
  }
  if (!isCodingSystemValue(system)) {
    return Response.json({ error: "Unknown coding system." }, { status: 400 });
  }

  try {
    const response = await getClient().codes.predict({
      system: [system], // exactly one entry for this demo
      context: [{ type: "text", text }], // NOT a raw string
    });
    return Response.json(response);
  } catch (err) {
    if (err instanceof CortiError) {
      const body = err.body;
      const detail =
        typeof body === "object" && body !== null && "detail" in body
          ? String((body as { detail?: unknown }).detail ?? "")
          : "";
      const status = err.statusCode && err.statusCode >= 400 ? err.statusCode : 502;
      const hint =
        err.statusCode === 401 || err.statusCode === 403
          ? " Check the credentials in .env (and that CORTI_ENVIRONMENT matches your API client)."
          : "";
      return Response.json(
        { error: `${detail || err.message || "Corti API request failed."}${hint}` },
        { status },
      );
    }
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    return Response.json({ error: message }, { status: 500 });
  }
}
