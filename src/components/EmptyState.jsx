import Kubo from "@/components/Kubo";
import Glyph from "@/components/Glyph";

export default function EmptyState({ emoji, title, body, action = null, kubo = false }) {
  return (
    <div className="rounded-[28px] border border-dashed border-border bg-card/60 px-5 py-8 text-center">
      {kubo ? (
        <div className="flex justify-center">
          <Kubo size={84} />
        </div>
      ) : (
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-secondary text-primary">
          <Glyph value={emoji} className="h-6 w-6" />
        </div>
      )}
      <h3 className="mt-3 text-[15px] font-bold">{title}</h3>
      {body ? <p className="mx-auto mt-1.5 max-w-[280px] text-[12px] leading-relaxed text-muted-foreground">{body}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}