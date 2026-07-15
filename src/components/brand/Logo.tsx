import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  showText?: boolean;
  href?: string | null;
};

export function Logo({ className, showText = true, href }: LogoProps) {
  const content = (
    <div className={cn("flex items-center gap-[11px]", className)}>
      <Image
        src="/auth/logo.svg"
        alt="Sociality"
        width={30}
        height={30}
        className="size-[30px]"
        priority
      />
      {showText ? (
        <span className="font-heading text-2xl font-bold leading-9 tracking-normal text-[#fdfdfd]">
          Sociality
        </span>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex">
        {content}
      </Link>
    );
  }

  return content;
}
