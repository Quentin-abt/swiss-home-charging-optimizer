"use client";

import { InfoIcon } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * A labelled text input for numbers, with optional unit, help, error and
 * warning. The warning (an unusual value, non-blocking) only shows once the
 * user leaves the field, so it does not flash while a number is typed.
 * type="text" + inputMode="decimal" (instead of type="number") lets users
 * type a comma as decimal separator, as usual in Switzerland, and still shows
 * a numeric keyboard on mobile.
 */
export function NumberField({
  id,
  label,
  value,
  onChange,
  unit,
  help,
  error,
  warning,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  help?: string;
  error?: string;
  warning?: string;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const shownWarning = isEditing || error ? undefined : warning;
  const unitId = `${id}-unit`;
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const warningId = `${id}-warning`;
  const describedBy = [
    unit && unitId,
    help && helpId,
    error && errorId,
    shownWarning && warningId,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setIsEditing(true)}
          onBlur={() => setIsEditing(false)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className="max-w-40"
        />
        {unit && (
          <span id={unitId} className="text-sm text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
      {help && (
        <p id={helpId} className="text-sm text-muted-foreground">
          {help}
        </p>
      )}
      {/* Always rendered, so screen readers announce the warning when it
          appears. Neutral colors: red is for errors, amber for estimates. */}
      <div aria-live="polite">
        {shownWarning && (
          <p id={warningId} className="flex gap-1.5 text-sm">
            <InfoIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            {shownWarning}
          </p>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
