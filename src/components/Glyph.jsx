import { cn } from "@/lib/utils";

const isImageSrc = (val) => typeof val === "string" && (val.startsWith("data:image/") || val.startsWith("blob:") || val.startsWith("http://") || val.startsWith("https://") || val.startsWith("capacitor://"));

export default function Glyph({ value = "✦", className = "h-6 w-6" }) {
  if (isImageSrc(value)) {
    return <img src={value} alt="Profile avatar" className={cn("h-full w-full rounded-[inherit] object-cover", className)} />;
  }
  return (
    <span className={className} aria-hidden="true">
      {value}
    </span>
  );
}
