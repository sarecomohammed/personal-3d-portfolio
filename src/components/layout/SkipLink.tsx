/**
 * SkipLink — visually hidden until focused. Lets keyboard users jump past
 * the navigation to the page main landmark.
 *
 * DESIGN_SYSTEM §18: "skip link, H1 واحد، heading order منطقي".
 */
import { cn } from "@/lib/utilities/cn";

export interface SkipLinkProps {
  /** Target element id. Defaults to `#main-content`. */
  href?: string;
  label?: string;
  className?: string;
}

export function SkipLink({
  href = "#main-content",
  label = "Skip to content",
  className,
}: SkipLinkProps) {
  return (
    <a href={href} className={cn("skip-link", className)}>
      {label}
    </a>
  );
}