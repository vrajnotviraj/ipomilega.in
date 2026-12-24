import { Reindeer } from "./Reindeer";

const INK = "var(--primary)";
const CHALK = "var(--background)";
const RED = "#9E1B32";

// Where each reindeer stands: x, y.
const TEAM = [[186, 40], [290, 30], [394, 20], [498, 10]];

/** The drawing of Santa's sleigh and four reindeer, facing right. */
export function Sleigh() {
  return (
    <svg className="sleigh" viewBox="0 -10 604 150" fill={INK}>
      {TEAM.map(([x, y], i) => (
        <Reindeer key={x} x={x} y={y} beat={i * -0.17} />
      ))}
      {/* Reins */}
      <path d="M112 74Q160 86 232 76L336 66L440 56L566 38" fill="none" stroke={INK} strokeWidth={1.4} />
      <g className="sled">
        {/* Sack */}
        <path d="M14 66C2 40 20 22 38 30C56 26 66 44 60 72V90H24Z" fill="#7A5A22" />
        <path d="M30 32Q38 38 47 31" fill="none" stroke={CHALK} strokeWidth={2} />
        {/* Santa */}
        <path d="M58 90C54 62 64 50 78 50C94 50 100 68 98 90Z" fill={RED} />
        <path d="M80 60Q90 76 110 73" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <circle cx={112} cy={73} r={5} />
        <circle cx={84} cy={39} r={10} fill="#E9B995" />
        <path d="M76 40Q84 45 95 41Q98 56 87 62Q74 58 76 40Z" fill={CHALK} />
        <path d="M73 34C74 20 86 18 93 32Z M75 28C66 22 60 28 55 36L60 38Q66 30 76 33Z" fill={RED} />
        <path d="M73 34L94 32" stroke={CHALK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={56} cy={38} r={4.5} fill={CHALK} />
        {/* Sleigh and runner */}
        <path d="M4 56C12 60 14 74 30 78H96C112 78 120 70 122 58C132 62 134 76 126 90C120 102 108 106 94 106H38C16 106 4 84 4 56Z" />
        <path d="M14 82Q22 97 40 98H94Q112 98 120 84" fill="none" stroke="var(--brand-accent)" strokeWidth={2} />
        <path d="M44 105V118M90 105V118M12 118H122C142 118 146 98 134 96" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
  );
}
