import { NextResponse } from "next/server";
import { displayApiKeyMissingResponse, fetchBackendAsDisplay, isDisplayAuthErrorResponse } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Proxy verso `GET /v1/settings` del backend (impostazioni centralizzate). */
export async function GET() {
    try {
        // Sessione dell'utente o, senza login, API key DISPLAY (sola lettura)
        const response = await fetchBackendAsDisplay("/v1/settings", { cache: "no-store" });
        if (!response) {
            return displayApiKeyMissingResponse();
        }
        // Chiave rifiutata dal backend: inoltra il codice al client
        if (isDisplayAuthErrorResponse(response)) return response;

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Settings fetch failed:", errorText);
            return NextResponse.json({ error: errorText }, { status: response.status });
        }

        return NextResponse.json(await response.json());
    } catch (error) {
        console.error("Settings proxy error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
