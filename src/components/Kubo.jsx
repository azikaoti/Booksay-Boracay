export default function Kubo({ size = 80, mood = "idle" }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="flex items-center justify-center rounded-2xl border border-border bg-muted text-xs font-bold text-foreground"
      aria-label={`Kubo (${mood})`}
    >
      Kubo · {mood}
    </div>
  );
}
