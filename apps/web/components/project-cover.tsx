import { cn } from "@/lib/utils"
import { SiteLogo } from "@/components/site-logo"

type ProjectCoverProps = {
  name: string
  category?: string
  className?: string
  /** Accessible label for the cover. */
  label?: string
}

/**
 * Generated campaign cover in the brand colors — no image asset needed, so a
 * new campaign never ships with a broken or stock picture.
 */
export function ProjectCover({ name, category, className, label }: ProjectCoverProps) {
  return (
    <div
      role="img"
      aria-label={label ?? name}
      className={cn(
        "relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950 text-center",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--primary),transparent_45%)] opacity-25"
        aria-hidden="true"
      />
      <SiteLogo variant="icon" size={48} iconTone="on-dark" className="relative" />
      <p className="relative mt-4 max-w-[90%] text-balance text-lg font-semibold tracking-tight text-white sm:text-xl">
        {name}
      </p>
      {category ? (
        <p className="relative mt-1 text-xs font-medium uppercase tracking-wider text-white/70">{category}</p>
      ) : null}
    </div>
  )
}
