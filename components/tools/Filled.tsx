import { Fragment } from "react";

/** A message template with its {values} filled in; values with a figure in them (but a company name) are set in mono. */
export function Filled({ template, values }: { template: string; values: Record<string, string | number> }) {
  return template.split(/\{(\w+)\}/g).map((part, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
    const value = String(values[part] ?? `{${part}}`);
    const isFigure = part !== "name" && /\d/.test(value);
    if (isFigure) return <span key={index} className="font-mono tabular-nums">{value}</span>;
    return <Fragment key={index}>{value}</Fragment>;
  });
}
