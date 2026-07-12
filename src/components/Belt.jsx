// Représentation visuelle d'une ceinture (unie ou bicolore pour les grades intermédiaires enfants).
export default function Belt({ couleurs, h = 20, w = 110 }) {
  const c1 = couleurs?.[0] || "#CCCCCC";
  const c2 = couleurs?.[1];
  return (
    <div
      className="relative shrink-0 rounded-sm"
      style={{
        height: h,
        width: w,
        background: c2 ? `linear-gradient(90deg, ${c1} 0 50%, ${c2} 50% 100%)` : c1,
        border: "1px solid rgba(0,0,0,0.2)",
        boxShadow: "inset 0 -3px 4px rgba(0,0,0,0.15)",
      }}
      role="img"
      aria-label={c2 ? "Ceinture bicolore" : "Ceinture"}
    >
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-sm"
        style={{ height: h * 0.85, width: h * 0.65, background: c1, border: "1.5px solid rgba(0,0,0,0.3)" }}
      />
    </div>
  );
}
