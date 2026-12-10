import { NextResponse } from "next/server";
import { getAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Campi che mynumeri può modificare su un display. */
const PATCHABLE_FIELDS = ["zoom", "alert"] as const;

/**
 * Proxy verso `PATCH /v1/displays/{id}` del backend (zoom e avviso del monitor).
 * Il backend valida i valori e notifica i client con l'evento SSE `display-update`.
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const token = await getAuthToken();

    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    // Inoltra solo i campi gestiti da mynumeri
    const patch = Object.fromEntries(
        PATCHABLE_FIELDS
            .filter(field => field in body)
            .map(field => [field, (body as Record<string, unknown>)[field]])
    );

    const backendUrl = process.env.API_URL || "http://localhost:3000";

    try {
        const response = await fetch(`${backendUrl}/v1/displays/${encodeURIComponent(id)}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Cookie": `${AUTH_COOKIE_NAME}=${token}`,
            },
            body: JSON.stringify(patch),
            cache: "no-store",
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Display patch failed:", errorText);
            return NextResponse.json({ error: errorText }, { status: response.status });
        }

        return NextResponse.json(await response.json());
    } catch (error) {
        console.error("Display patch proxy error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
