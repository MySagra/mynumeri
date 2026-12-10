"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Monitor, Zap, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
    DISPLAY_ZOOM_MAX,
    DISPLAY_ZOOM_MIN,
    displayZoomOf,
    patchDisplay,
    useDisplays,
    useSelectedDisplayId,
} from "@/lib/displays";

const ZOOM_PRESETS = [50, 100, 200];

/**
 * Zoom dei numeri sul display pubblico. È un'impostazione del singolo monitor
 * (backend, `PATCH /v1/displays/{id}`): si sceglie quale monitor configurare,
 * partendo da quello selezionato nel manager.
 */
export function DisplayZoomSettingsCard() {
    const { t } = useTranslation();
    const { displays, error } = useDisplays();
    const managerDisplayId = useSelectedDisplayId("manager");

    const [pickedId, setPickedId] = useState<string | null>(null);
    // Valore in modifica, legato al monitor su cui è stato scelto
    const [draft, setDraft] = useState<{ id: string; zoom: number } | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const target = displays?.find(d => d.id === pickedId)
        ?? displays?.find(d => d.id === managerDisplayId)
        ?? displays?.[0]
        ?? null;
    const savedZoom = displayZoomOf(target);
    const zoom = target && draft?.id === target.id ? draft.zoom : savedZoom;
    const hasChanges = !!target && zoom !== savedZoom;
    const isLoading = displays === null && !error;

    const setZoom = (value: number) => {
        if (target) setDraft({ id: target.id, zoom: value });
    };

    const handleSave = async () => {
        if (!target) return;
        setIsSaving(true);
        try {
            await patchDisplay(target.id, { zoom });
            setDraft(null);
            toast.success(t("settings.zoomSaved"));
        } catch (err) {
            console.error("Zoom save error:", err);
            toast.error(t("settings.saveError"));
        } finally {
            setIsSaving(false);
        }
    };

    const fill = ((zoom - DISPLAY_ZOOM_MIN) / (DISPLAY_ZOOM_MAX - DISPLAY_ZOOM_MIN)) * 100;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2 select-none">
                    <Zap className="h-5 w-5 text-blue-600" />
                    <CardTitle>{t("settings.displayZoom")}</CardTitle>
                </div>
                <CardDescription className="select-none">
                    {t("settings.displayZoomDesc")}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-20 rounded-lg" />
                ) : !target ? (
                    <p className="text-sm text-muted-foreground select-none">
                        {error ? t("displays.loadError") : t("displays.none")}
                    </p>
                ) : (
                    <div className="flex flex-col gap-5">
                        {displays && displays.length > 1 && (
                            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("settings.zoomMonitor")}>
                                {displays.map(d => (
                                    <Button
                                        key={d.id}
                                        type="button"
                                        role="radio"
                                        aria-checked={d.id === target.id}
                                        variant={d.id === target.id ? "default" : "outline"}
                                        size="sm"
                                        className="cursor-pointer select-none"
                                        onClick={() => setPickedId(d.id)}
                                    >
                                        <Monitor className="h-4 w-4" />
                                        {d.name}
                                        <span className="tabular-nums opacity-70">{displayZoomOf(d)}%</span>
                                    </Button>
                                ))}
                            </div>
                        )}
                        <div className="flex items-center justify-center gap-3 p-4 bg-blue-50 dark:bg-blue-950/30 rounded-xl">
                            <ZoomOut className="h-5 w-5 text-blue-600" />
                            <div className="flex-1">
                                <input
                                    type="range"
                                    min={DISPLAY_ZOOM_MIN}
                                    max={DISPLAY_ZOOM_MAX}
                                    step="10"
                                    value={zoom}
                                    onChange={(e) => setZoom(parseInt(e.target.value, 10))}
                                    aria-label={t("settings.displayZoom")}
                                    className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer dark:bg-blue-800"
                                    style={{
                                        background: `linear-gradient(to right, rgb(96, 165, 250) 0%, rgb(96, 165, 250) ${fill}%, rgb(229, 231, 235) ${fill}%, rgb(229, 231, 235) 100%)`
                                    }}
                                />
                            </div>
                            <ZoomIn className="h-5 w-5 text-blue-600" />
                            <span className="text-lg font-bold min-w-14 text-center text-blue-700 dark:text-blue-400 tabular-nums">
                                {zoom}%
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {ZOOM_PRESETS.map(preset => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setZoom(preset)}
                                    className={cn(
                                        "py-2 px-3 rounded-lg text-xs font-semibold transition-colors",
                                        zoom === preset
                                            ? "bg-blue-600 text-white"
                                            : "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600"
                                    )}
                                >
                                    {preset}%
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex justify-end mt-6">
                    <Button onClick={handleSave} disabled={!hasChanges || isSaving || isLoading} className="bg-blue-600 hover:bg-blue-700">
                        {isSaving ? t("settings.saving") : t("settings.save")}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
