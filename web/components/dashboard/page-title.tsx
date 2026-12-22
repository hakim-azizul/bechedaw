export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div className="space-y-2">
      <h1 className="text-h2">{title}</h1>
      {text && <p className="max-w-prose text-muted-foreground">{text}</p>}
    </div>
  );
}
