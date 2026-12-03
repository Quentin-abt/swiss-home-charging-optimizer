"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { searchMunicipalities } from "@/lib/data/tariffs";
import type { MunicipalityTariffs, TariffsFile } from "@/lib/data/types";

/**
 * Municipality autocomplete. cmdk provides the accessible combobox (keyboard
 * navigation, listbox roles); its own filtering is disabled
 * (shouldFilter={false}) and replaced by our accent- and case-insensitive
 * searchMunicipalities.
 */
export function MunicipalityField({
  tariffs,
  loadFailed,
  selected,
  onSelect,
  help,
}: {
  /** null while the tariffs file is loading. */
  tariffs: TariffsFile | null;
  loadFailed: boolean;
  selected: MunicipalityTariffs | null;
  onSelect: (municipality: MunicipalityTariffs | null) => void;
  help: string;
}) {
  const t = useTranslations("Simulator.municipality");
  const [query, setQuery] = useState("");
  const results = tariffs ? searchMunicipalities(tariffs, query, 8) : [];

  if (selected) {
    return (
      <div className="space-y-1.5">
        <p className="text-sm font-medium">{t("label")}</p>
        <div className="flex flex-wrap items-center gap-2">
          <p aria-live="polite">
            {t("selected", { name: selected.name, canton: selected.canton })}
          </p>
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 underline"
            onClick={() => {
              onSelect(null);
              setQuery("");
            }}
          >
            {t("change")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {/* Visible label; screen readers use cmdk's own label (same text). */}
      <p className="text-sm font-medium" aria-hidden>
        {t("label")}
      </p>
      {loadFailed ? (
        <p className="text-sm">{t("loadError")}</p>
      ) : (
        <Command
          shouldFilter={false}
          label={t("label")}
          className="rounded-md border"
        >
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder={tariffs ? t("placeholder") : t("loading")}
            disabled={!tariffs}
            aria-describedby="municipality-help"
          />
          {/* The list is always rendered (empty until the user types), so the
              input's aria-controls always points to an existing element. */}
          <CommandList>
            {tariffs && query.trim() !== "" && (
              <CommandEmpty>{t("noResult")}</CommandEmpty>
            )}
            {results.map((municipality) => (
              <CommandItem
                key={municipality.bfs}
                value={String(municipality.bfs)}
                onSelect={() => onSelect(municipality)}
              >
                {t("option", {
                  name: municipality.name,
                  canton: municipality.canton,
                })}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      )}
      <p id="municipality-help" className="text-sm text-muted-foreground">
        {help}
      </p>
    </div>
  );
}
