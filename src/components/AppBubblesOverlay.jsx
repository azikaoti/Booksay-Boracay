import React from "react";

const BUBBLES = [
  { cls: "sb-ab--1" },
  { cls: "sb-ab--2" },
  { cls: "sb-ab--3" },
  { cls: "sb-ab--4" },
  { cls: "sb-ab--5" },
  { cls: "sb-ab--6" },
  { cls: "sb-ab--7" },
  { cls: "sb-ab--8" },
  { cls: "sb-ab--9" },
  { cls: "sb-ab--10" },
  { cls: "sb-ab--11" },
  { cls: "sb-ab--12" },
];

export default function AppBubblesOverlay() {
  return (
    <div
      aria-hidden="true"
      className="sb-app-bubbles pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {BUBBLES.map((b) => (
        <span key={b.cls} className={`sb-app-bubble ${b.cls}`} />
      ))}
    </div>
  );
}
