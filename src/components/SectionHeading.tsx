import clsx from "clsx";
import type { ReactNode } from "react";

type Props = {
  kicker?: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  kicker,
  title,
  description,
  className,
  align = "left",
}: Props) {
  return (
    <div className={clsx(align === "center" && "text-center", className)}>
      {kicker && (
        <p className="font-hand text-lg text-ketchup-500">{kicker}</p>
      )}
      <h2 className="mt-1 font-display text-3xl uppercase leading-tight text-char-900 sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-char-800/90">
          {description}
        </p>
      )}
    </div>
  );
}
