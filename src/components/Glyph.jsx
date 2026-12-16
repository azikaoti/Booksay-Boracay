export default function Glyph({ value = "✦", className = "h-6 w-6" }) {
  return (
    <span className={className} aria-hidden="true">
      {value}
    </span>
  );
}