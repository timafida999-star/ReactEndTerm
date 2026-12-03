const BODIES = {
  coupe: { shell: 'M16 68 L28 54 L70 47 L100 30 L148 28 L182 45 L218 50 L226 64 L222 72 L16 72 Z', glass: 'M78 47 L104 34 L144 33 L170 46 Z' },
  sedan: { shell: 'M14 68 L24 53 L60 48 L88 30 L156 30 L184 46 L220 51 L226 66 L222 72 L14 72 Z', glass: 'M68 48 L92 35 L152 35 L174 47 Z' },
  hatchback: { shell: 'M20 68 L28 53 L64 46 L92 27 L172 25 L198 46 L214 52 L218 68 L214 72 L20 72 Z', glass: 'M72 46 L96 31 L166 30 L186 46 Z' },
  muscle: { shell: 'M12 68 L20 50 L76 45 L100 31 L146 31 L170 44 L224 47 L230 63 L226 72 L12 72 Z', glass: 'M84 45 L104 35 L142 35 L160 45 Z' },
  roadster: { shell: 'M18 68 L28 55 L86 50 L104 40 L126 40 L140 49 L214 52 L222 66 L218 72 L18 72 Z', glass: 'M108 42 L124 42 L134 49 L100 49 Z' }
};

const Wheel = ({ x }) => (
  <g>
    <circle cx={x} cy="72" r="17" fill="#0b0c0f" />
    <circle cx={x} cy="72" r="10" fill="#2c3038" />
    <circle cx={x} cy="72" r="4" fill="#9aa0aa" />
  </g>
);

const CarSilhouette = ({ body = 'coupe', color = '#e8e8e8', className = '', label }) => {
  const shape = BODIES[body] || BODIES.coupe;
  return (
    <svg className={`car-silhouette ${className}`} viewBox="0 0 240 100" role="img" aria-label={label || `${body} silhouette`}>
      <ellipse cx="120" cy="90" rx="108" ry="6" fill="rgba(0,0,0,0.45)" />
      <path d={shape.shell} fill={color} />
      <path d={shape.shell} fill="url(#shine)" opacity="0.35" />
      <path d={shape.glass} fill="#14171c" opacity="0.92" />
      <path d="M30 62 L214 60" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
      <rect x="214" y="54" width="10" height="5" rx="2" fill="#ffd27a" />
      <rect x="16" y="56" width="8" height="5" rx="2" fill="#ff3b30" />
      <Wheel x={62} />
      <Wheel x={184} />
      <defs>
        <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default CarSilhouette;
