/**
 * Errore applicativo che rappresenta una risposta non ok da un'API.
 *
 * Il client effettua le richieste tramite `apiFetch` (vedi `lib/api.ts`), che
 * solleva un `ApiError` quando la risposta non è ok. Il chiamante può quindi
 * usare `instanceof ApiError` (oppure `handleApiError`) per gestire in modo
 * centralizzato i casi di sessione scaduta (401/403) e di errore server (>=500).
 */
export class ApiError extends Error {
    readonly status: number;
    readonly code?: string;

    constructor(status: number, message?: string, code?: string) {
        super(message ?? `API request failed with status ${status}`);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }

    /** 401/403: sessione assente, scaduta o permessi insufficienti. */
    get isAuthError(): boolean {
        return this.status === 401 || this.status === 403;
    }

    /** >=500: errore lato server. */
    get isServerError(): boolean {
        return this.status >= 500;
    }
}

/**
 * Codici restituiti dalle route del display senza login:
 * - `DISPLAY_API_KEY_MISSING`: la variabile `DISPLAY_API_KEY` non è impostata;
 * - `DISPLAY_API_KEY_INVALID`: la chiave impostata è rifiutata dal backend.
 */
export const DISPLAY_API_KEY_MISSING = "DISPLAY_API_KEY_MISSING";
export const DISPLAY_API_KEY_INVALID = "DISPLAY_API_KEY_INVALID";

/** Perché la chiave impostata non è valida. */
export type DisplayApiKeyProblem = "not_recognized" | "revoked" | "wrong_type";

/** True se l'errore riguarda la API key DISPLAY (mancante o non valida). */
export function isDisplayApiKeyError(error: unknown): boolean {
    return error instanceof ApiError
        && (error.code === DISPLAY_API_KEY_MISSING || error.code === DISPLAY_API_KEY_INVALID);
}
