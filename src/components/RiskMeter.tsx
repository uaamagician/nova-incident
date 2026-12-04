// 風險不直接顯示數字,只用顏色和長度暗示。
export function riskTone(risk: number) {
  if (risk >= 70) return { bar: "bg-[#e0452a]", text: "危險", dot: "bg-[#e0452a]" };
  if (risk >= 45) return { bar: "bg-[#f08a24]", text: "警戒", dot: "bg-[#f08a24]" };
  if (risk >= 20) return { bar: "bg-[#f5c542]", text: "留意", dot: "bg-[#f5c542]" };
  return { bar: "bg-[#47c97a]", text: "平穩", dot: "bg-[#47c97a]" };
}

export default function RiskMeter({ risk, className = "w-16" }: { risk: number; className?: string }) {
  const t = riskTone(risk);
  const pct = Math.max(6, Math.min(100, risk)); // 再低也留一點長度,看得出是條進度
  return (
    <span className={`inline-block h-1.5 rounded-full bg-[#dbe6fb] overflow-hidden align-middle ${className}`} aria-label="目前的處境">
      <span className={`block h-full rounded-full transition-all duration-700 ${t.bar}`} style={{ width: `${pct}%` }} />
    </span>
  );
}
