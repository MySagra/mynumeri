import { NextResponse } from "next/server";
import { displayApiKeyMissingResponse, fetchBackendAsDisplay, isDisplayAuthErrorResponse } from "@/lib/auth";

export async function GET() {
    // Sessione dell'utente o, senza login, API key DISPLAY (sola lettura)
    const response = await fetchBackendAsDisplay("/v1/stations", { cache: "no-store" });

    if (!response) {
        return displayApiKeyMissingResponse();
    }

    // Chiave rifiutata dal backend: inoltra il codice al client
    if (isDisplayAuthErrorResponse(response)) return response;

    if (!response.ok) {
        const errorText = await response.text();
        return NextResponse.json({ error: errorText }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
}
