import { UpdatedAt } from "@/components/ui/UpdatedAt";

/** A tool page's h1, its one-line lede, and "Updated <time>" when there is a time. `children` sits under them. */
export function ToolHeader({ title, lede, updatedLabel = "", updatedAt, children }: {
  title: string;
  lede: string;
  updatedLabel?: string;
  updatedAt?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <header className="mt-6">
      <h1 className="type-hero text-[32px] text-balance break-words text-foreground sm:text-[40px]">{title}</h1>
      <p className="mt-3 max-w-[60ch] text-pretty text-foreground">{lede}</p>
      <UpdatedAt raw={updatedAt} label={updatedLabel} className="mt-2 text-sm" />
      {children}
    </header>
  );
}
