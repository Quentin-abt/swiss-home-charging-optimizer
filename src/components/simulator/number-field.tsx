import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * A labelled text input for numbers, with optional unit, help and error.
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
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  help?: string;
  error?: string;
}) {
  const unitId = `${id}-unit`;
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const describedBy = [unit && unitId, help && helpId, error && errorId]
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
      {error && (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
