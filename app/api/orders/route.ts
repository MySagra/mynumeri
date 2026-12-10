import { NextResponse } from "next/server";
import { displayApiKeyMissingResponse, fetchBackendAsDisplay, isDisplayAuthErrorResponse } from "@/lib/auth";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    // Default to passing large limit to fetch all, if not specified
    if (!searchParams.has("limit")) {
        searchParams.set("limit", "100");
    }

    try {
        // Sessione dell'utente o, senza login, API key DISPLAY (sola lettura)
        const response = await fetchBackendAsDisplay(`/v1/orders?${searchParams.toString()}`, { cache: 'no-store' });
        if (!response) {
            return displayApiKeyMissingResponse();
        }
        // Chiave rifiutata dal backend: inoltra il codice al client
        if (isDisplayAuthErrorResponse(response)) return response;

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Backend fetch failed:", errorText);
            return NextResponse.json({ error: errorText }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error("Proxy fetch error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
