interface LogoProps {
  fontSize?: number;
  accent?: string;
}

/**
 * Logo Sportify Pro — Fading Triple.
 * 3 chevrons empilés avec opacité décroissante + wordmark Archivo Black.
 * La hauteur des chevrons s'aligne sur la cap-height du texte.
 * @param fontSize - Taille du texte en pixels (défaut 20)
 * @param accent - Couleur d'accent des chevrons (défaut #E63946)
 * @returns Le composant logo SVG + texte
 */
export default function Logo({ fontSize = 20, accent = "#E63946" }: Readonly<LogoProps>) {
  const capHeight = Math.round(fontSize * 0.72);
  const H = capHeight;
  const W = H * 0.95;
  const stroke = Math.max(2, H * 0.16);
  const chevH = (H / 3) * 1.45;
  const opacities = [1, 0.55, 0.25];

  const gap = Math.round(fontSize * 0.22);
  const proGap = Math.round(fontSize * 0.1);

  function chevron(cy: number, opacity: number) {
    const cx = W / 2;
    const yTop = cy - chevH / 2;
    const yBot = cy + chevH / 2;
    const d = `M ${cx - W / 2} ${yBot} L ${cx} ${yTop} L ${cx + W / 2} ${yBot}`;
    return (
      <path
        key={cy}
        d={d}
        stroke={accent}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacity}
      />
    );
  }

  const centers = [chevH / 2, H / 2, H - chevH / 2];

  return (
    <div className="inline-flex items-center" style={{ gap: `${gap}px`, lineHeight: 1 }}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", overflow: "visible", transform: "rotate(90deg)" }}
      >
        {centers.map((cy, i) => chevron(cy, opacities[i]))}
      </svg>
      <div className="flex items-baseline">
        <span
          style={{
            fontFamily: '"Archivo", system-ui, sans-serif',
            fontWeight: 900,
            letterSpacing: "-0.04em",
            fontSize: `${fontSize}px`,
            color: "#0B0B0B",
            lineHeight: 1,
          }}
        >
          Sportify
        </span>
        <span
          style={{
            fontFamily: '"Archivo", system-ui, sans-serif',
            fontWeight: 900,
            letterSpacing: "-0.04em",
            fontSize: `${fontSize}px`,
            color: "#9A9A9A",
            lineHeight: 1,
            marginLeft: `${proGap}px`,
          }}
        >
          Pro
        </span>
      </div>
    </div>
  );
}
