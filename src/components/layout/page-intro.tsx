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
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-2 text-muted-foreground">{description}</p>
    </>
  );
}
