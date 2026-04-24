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
    <div
      className={clsx(
        "max-w-full",
        align === "center" && "text-center",
        className,
      )}
    >
      {kicker && (
        <p className="font-hand text-base text-ketchup-500 sm:text-lg">
          {kicker}
        </p>
      )}
      <h2 className="mt-1 font-display text-2xl uppercase leading-tight text-char-900 xs:text-3xl sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-char-800/90 sm:mt-3 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
