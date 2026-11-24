import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
    DISPLAY_API_KEY_INVALID,
    DISPLAY_API_KEY_MISSING,
    type DisplayApiKeyProblem,
} from "@/lib/api-error";

export const COOKIE_STORE_NAME = "mynumeri_session"; // nome con cui viene salvato localmente
export const AUTH_COOKIE_NAME = "mysagra_session"; // nome con cui viene inviato/ricevuto dal backend

/** Header che marca le risposte di errore sulla API key generate da mynumeri. */
const DISPLAY_AUTH_ERROR_HEADER = "X-Display-Auth-Error";

/** Prefisso delle API key di tipo DISPLAY. */
const DISPLAY_API_KEY_PREFIX = "ms_ds_";

/**
 * Restituisce il sessionId di autenticazione dal cookie HTTP-only.
 * Da usare solo in Server Components, Server Actions e Route Handlers.
 */
export async function getAuthToken(): Promise<string | null> {
    const cookieStore = await cookies();
    return cookieStore.get(COOKIE_STORE_NAME)?.value ?? null;
}

/**
 * API key DISPLAY (`ms_ds_`) del backend, solo lato server: permette di aprire
 * la pagina display senza login. Il backend la accetta solo in lettura su
 * ordini, postazioni, monitor, impostazioni e canale SSE `display`.
 */
function getDisplayApiKey(): string | null {
    return process.env.DISPLAY_API_KEY?.trim() || null;
}

function backendUrl(): string {
    return process.env.API_URL || "http://localhost:3000";
}

/** Risposta 401 quando non c'è login e la API key DISPLAY non è impostata. */
export function displayApiKeyMissingResponse() {
    return NextResponse.json(
        { error: "Display API key not configured", code: DISPLAY_API_KEY_MISSING },
        { status: 401, headers: { [DISPLAY_AUTH_ERROR_HEADER]: "missing" } }
    );
}

/** Risposta 401 quando la API key DISPLAY impostata viene rifiutata dal backend. */
function displayApiKeyInvalidResponse(reason: DisplayApiKeyProblem) {
    return NextResponse.json(
        { error: reason, code: DISPLAY_API_KEY_INVALID },
        { status: 401, headers: { [DISPLAY_AUTH_ERROR_HEADER]: "invalid" } }
    );
}

/** True per le risposte di errore sulla API key create da `fetchBackendAsDisplay`: vanno inoltrate così come sono. */
export function isDisplayAuthErrorResponse(response: Response): boolean {
    return response.headers.has(DISPLAY_AUTH_ERROR_HEADER);
}

/**
 * Motivo per cui il backend ha rifiutato la chiave, oppure `null` se la
 * risposta non riguarda la chiave (in quel caso il corpo resta da leggere).
 *
 * Errori di `validateApiKey`/`authenticate` del backend:
 * - 400 "Invalid API key" / "Malformed X-API-KEY header": chiave malformata;
 * - 401 "Invalid API Key": chiave sconosciuta;
 * - 403 "API Key has been revoked": chiave revocata;
 * - 403 "Insufficient permissions": chiave di un altro tipo (PRINTER, WEBAPP).
 * Un 400 di altro tipo (es. validazione della query) non riguarda la chiave.
 */
async function apiKeyRejection(response: Response): Promise<DisplayApiKeyProblem | null> {
    if (response.status !== 400 && response.status !== 401 && response.status !== 403) return null;
    const text = await response.clone().text().catch(() => "");
    if (response.status === 400) return /api.?key/i.test(text) ? "not_recognized" : null;
    if (response.status === 403) return /revoked/i.test(text) ? "revoked" : "wrong_type";
    return "not_recognized";
}

/**
 * Chiamata al backend per le rotte lette dal display.
 *
 * Usa la sessione dell'utente se presente; altrimenti, o se la sessione è
 * scaduta (401), ripiega sulla API key DISPLAY. Se il backend rifiuta la chiave
 * restituisce una risposta 401 con codice `DISPLAY_API_KEY_INVALID`.
 * Restituisce `null` se non ci sono credenziali da usare.
 */
export async function fetchBackendAsDisplay(path: string, init: RequestInit = {}): Promise<Response | null> {
    const token = await getAuthToken();
    const apiKey = getDisplayApiKey();

    const send = (auth: Record<string, string>) =>
        fetch(`${backendUrl()}${path}`, { ...init, headers: { ...(init.headers as Record<string, string>), ...auth } });

    if (token) {
        const response = await send({ "Cookie": `${AUTH_COOKIE_NAME}=${token}` });
        if (response.status !== 401 || !apiKey) return response;
        // Consuma il corpo (piccolo) del 401 così la connessione si libera
        await response.arrayBuffer().catch(() => undefined);
    }

    if (!apiKey) return null;
    if (!apiKey.startsWith(DISPLAY_API_KEY_PREFIX)) return displayApiKeyInvalidResponse("wrong_type");

    const response = await send({ "X-API-KEY": apiKey });
    const rejection = await apiKeyRejection(response);
    return rejection ? displayApiKeyInvalidResponse(rejection) : response;
}

export type DisplayAccess = {
    loggedIn: boolean;
    apiKeyConfigured: boolean;
    /** Problema sulla chiave, verificato sul backend solo se serve (nessun login). */
    apiKeyProblem: DisplayApiKeyProblem | null;
};

/**
 * Credenziali del display. Senza login la chiave viene provata sulla lista
 * ordini, l'unica rotta che il backend apre solo alle chiavi DISPLAY: così una
 * chiave PRINTER o WEBAPP risulta di tipo sbagliato.
 */
export async function getDisplayAccess(): Promise<DisplayAccess> {
    const loggedIn = !!(await getAuthToken());
    const apiKey = getDisplayApiKey();
    const access: DisplayAccess = { loggedIn, apiKeyConfigured: !!apiKey, apiKeyProblem: null };
    if (loggedIn || !apiKey) return access;

    if (!apiKey.startsWith(DISPLAY_API_KEY_PREFIX)) return { ...access, apiKeyProblem: "wrong_type" };

    try {
        // `limit` deve stare tra 20 e 100 (GetOrdersQuerySchema del backend)
        const response = await fetch(`${backendUrl()}/v1/orders?limit=20`, {
            headers: { "X-API-KEY": apiKey },
            cache: "no-store",
        });
        const rejection = await apiKeyRejection(response);
        if (!rejection) await response.arrayBuffer().catch(() => undefined);
        return { ...access, apiKeyProblem: rejection };
    } catch {
        // Backend non raggiungibile: non è un problema della chiave
        return access;
    }
}
