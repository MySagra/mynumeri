"use client";

import { KeyRound, RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DisplayApiKeyProblem } from "@/lib/api-error";

/** Perché il display non può aprirsi senza login. */
export type DisplayApiKeyIssue =
    | { kind: "missing" }
    | { kind: "invalid"; reason: DisplayApiKeyProblem | null };

type Message = { title: string; body: string; steps: readonly string[] };

/**
 * Testi fissi in entrambe le lingue: il monitor può essere aperto da chiunque,
 * senza login e senza preferenza di lingua salvata.
 */
const MISSING: Record<"it" | "en", Message> = {
    it: {
        title: "API key del display non impostata",
        body: "Per aprire il display senza effettuare il login serve una API key di tipo DISPLAY (ms_ds_).",
        steps: [
            "Crea la chiave dal pannello amministratore di MySagra.",
            "Impostala nella variabile d'ambiente DISPLAY_API_KEY di MyNumeri.",
            "Riavvia MyNumeri e ricarica questa pagina.",
        ],
    },
    en: {
        title: "Display API key not set",
        body: "Opening the display without logging in requires a DISPLAY API key (ms_ds_).",
        steps: [
            "Create the key from the MySagra admin panel.",
            "Set it in the DISPLAY_API_KEY environment variable of MyNumeri.",
            "Restart MyNumeri and reload this page.",
        ],
    },
};

const INVALID_REASON: Record<DisplayApiKeyProblem, Record<"it" | "en", string>> = {
    not_recognized: {
        it: "La chiave impostata in DISPLAY_API_KEY non è riconosciuta dal backend MySagra: potrebbe essere stata copiata male o eliminata.",
        en: "The key set in DISPLAY_API_KEY is not recognised by the MySagra backend: it may have been copied incorrectly or deleted.",
    },
    revoked: {
        it: "La chiave impostata in DISPLAY_API_KEY è stata revocata.",
        en: "The key set in DISPLAY_API_KEY has been revoked.",
    },
    wrong_type: {
        it: "La chiave impostata in DISPLAY_API_KEY non è di tipo DISPLAY: deve iniziare con ms_ds_.",
        en: "The key set in DISPLAY_API_KEY is not a DISPLAY key: it must start with ms_ds_.",
    },
};

function invalidMessages(reason: DisplayApiKeyProblem | null): Record<"it" | "en", Message> {
    const why = INVALID_REASON[reason ?? "not_recognized"];
    return {
        it: {
            title: "API key del display non valida",
            body: why.it,
            steps: [
                "Crea una nuova chiave di tipo DISPLAY dal pannello amministratore di MySagra.",
                "Sostituiscila nella variabile d'ambiente DISPLAY_API_KEY di MyNumeri.",
                "Riavvia MyNumeri e ricarica questa pagina.",
            ],
        },
        en: {
            title: "Display API key not valid",
            body: why.en,
            steps: [
                "Create a new DISPLAY key from the MySagra admin panel.",
                "Replace it in the DISPLAY_API_KEY environment variable of MyNumeri.",
                "Restart MyNumeri and reload this page.",
            ],
        },
    };
}

/** Avviso mostrato al posto del display quando, senza login, la API key DISPLAY manca o non è valida. */
export function DisplayApiKeyAlert({ issue }: { issue: DisplayApiKeyIssue }) {
    const invalid = issue.kind === "invalid";
    const messages = invalid ? invalidMessages(issue.reason) : MISSING;
    const Icon = invalid ? ShieldAlert : KeyRound;

    return (
        <div className="bg-muted flex min-h-svh items-center justify-center p-6">
            <div
                role="alert"
                className={invalid
                    ? "w-full max-w-4xl rounded-2xl border border-red-300 bg-card p-6 shadow-sm md:p-8 dark:border-red-800"
                    : "w-full max-w-4xl rounded-2xl border border-amber-300 bg-card p-6 shadow-sm md:p-8 dark:border-amber-700"}
            >
                <div className="mb-6 flex items-center justify-center">
                    <div className={invalid
                        ? "flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
                        : "flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400"}
                    >
                        <Icon className="h-7 w-7" />
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2 md:divide-x md:divide-border">
                    {(["it", "en"] as const).map((lang, i) => {
                        const m = messages[lang];
                        return (
                            <section key={lang} lang={lang} className={i > 0 ? "border-t pt-6 md:border-t-0 md:pt-0 md:pl-6" : undefined}>
                                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground select-none">
                                    {lang}
                                </span>
                                <h1 className="mt-1 text-xl font-bold text-balance select-none">{m.title}</h1>
                                <p className="mt-2 text-sm text-muted-foreground text-balance">{m.body}</p>
                                <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
                                    {m.steps.map(step => <li key={step}>{step}</li>)}
                                </ol>
                            </section>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-center">
                    <Button onClick={() => window.location.reload()} className="cursor-pointer select-none">
                        <RefreshCw className="h-4 w-4" />
                        Ricarica / Reload
                    </Button>
                </div>
            </div>
        </div>
    );
}
