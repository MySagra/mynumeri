import { NextResponse } from "next/server";
import { getDisplayAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Stato delle credenziali del display: la pagina lo controlla all'apertura per
 * mostrare un avviso (invece del login) se manca la API key DISPLAY.
 */
export async function GET() {
    return NextResponse.json(await getDisplayAccess(), { headers: { "Cache-Control": "no-store" } });
}
