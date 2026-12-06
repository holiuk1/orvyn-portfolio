import styles from "./SystemsVisual.module.css";

const nodes = [
  { label: "ERP", x: 92, y: 96 },
  { label: "CRM", x: 214, y: 34 },
  { label: "Teams", x: 54, y: 280 },
  { label: "Analytics", x: 486, y: 262 },
  { label: "Mobile", x: 356, y: 486 },
  { label: "Workflows", x: 420, y: 444 },
];
const hub = { x: 280, y: 256 };

function curve(x: number, y: number) {
  const mx = (x + hub.x) / 2;
  const my = (y + hub.y) / 2;
  // Bend each connector slightly to avoid a rigid star shape.
  const cx = mx + (hub.y - y) * 0.18;
  const cy = my - (hub.x - x) * 0.18;
  return `M${x} ${y} Q${cx} ${cy} ${hub.x} ${hub.y}`;
}

/** Abstract illustration of connected business systems. Purely decorative. */
export function SystemsVisual() {
  return (
    <div className={styles.wrap} aria-hidden="true">
      <svg viewBox="0 0 560 520" className={styles.svg}>
        <defs>
          <linearGradient id="hubFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e9eef6" />
          </linearGradient>
          <filter id="hubShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="18" stdDeviation="20" floodColor="#1d2b43" floodOpacity="0.12" />
          </filter>
        </defs>

        <circle cx={hub.x} cy={hub.y} r="120" className={styles.ring} />
        <circle cx={hub.x} cy={hub.y} r="196" className={styles.ring} />
        <circle cx={hub.x} cy={hub.y} r="250" className={`${styles.ring} ${styles.ringFaint}`} />

        {nodes.map((n, i) => (
          <g key={n.label}>
            <path d={curve(n.x, n.y)} className={styles.link} />
            <path d={curve(n.x, n.y)} className={styles.flow} style={{ animationDelay: `${i * -0.9}s` }} />
          </g>
        ))}

        <g filter="url(#hubShadow)">
          <rect x={hub.x - 62} y={hub.y - 62} width="124" height="124" rx="34" fill="url(#hubFill)" stroke="#e3e8ef" />
        </g>
        <circle cx={hub.x} cy={hub.y} r="26" fill="none" stroke="#1b2230" strokeWidth="9" />
        <circle cx={hub.x + 26} cy={hub.y - 26} r="7" fill="#2d69ee" />

        {nodes.map((n) => {
          const w = n.label.length * 8.4 + 44;
          return (
            <g key={`${n.label}-node`} transform={`translate(${n.x - w / 2} ${n.y - 19})`}>
              <rect width={w} height="38" rx="19" className={styles.node} />
              <circle cx="19" cy="19" r="4" className={styles.nodeDot} />
              <text x="31" y="24" className={styles.nodeText}>
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className={`${styles.card} ${styles.cardTop}`}>
        <span className={styles.cardLabel}>Workflow</span>
        <strong>Purchase approval</strong>
        <ol className={styles.steps}>
          <li data-done="true">Request</li>
          <li data-done="true">Review</li>
          <li>Approve</li>
        </ol>
      </div>
      <div className={`${styles.card} ${styles.cardBottom}`}>
        <span className={styles.cardLabel}>Integration layer</span>
        <strong>
          <span className="status-dot" /> 6 systems connected
        </strong>
        <span className={styles.cardMeta}>Illustration</span>
      </div>
    </div>
  );
}
