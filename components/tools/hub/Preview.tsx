/** A few real rows from today's data inside a hub tile: a two-column table, name (and a muted line) left, figure right. */
export function Preview({ head, rows }: {
  head: [string, string];
  rows: { key: string; main: string; sub?: string; value: React.ReactNode }[];
}) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-xs text-muted-foreground">
          <th scope="col" className="pb-1.5 text-left font-medium">{head[0]}</th>
          <th scope="col" className="pb-1.5 pl-4 text-right font-medium whitespace-nowrap">{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className="border-t border-border">
            <td className="w-full max-w-0 py-2.5">
              <span className="block truncate font-medium text-foreground">{row.main}</span>
              {row.sub && <span className="block truncate text-muted-foreground">{row.sub}</span>}
            </td>
            <td className="py-2.5 pl-4 text-right whitespace-nowrap text-foreground">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
