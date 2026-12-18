export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div>
      <h1 className="text-2xl">{title}</h1>
      {text && <p className="mt-1 text-muted-foreground">{text}</p>}
    </div>
  );
}
