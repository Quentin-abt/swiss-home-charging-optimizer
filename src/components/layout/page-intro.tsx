// Title + one-line description shown at the top of every page.
// Receives already-translated strings, so it stays a plain presentational
// component.
export function PageIntro({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    // A wrapper (not a fragment), so parent spacing utilities treat the
    // title and its description as one block.
    <div>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-[68ch] text-lg leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
