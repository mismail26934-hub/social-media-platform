import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";

type AuthCardVariant = "desktop" | "mobile";

type AuthCardProps = {
  title: string;
  children: React.ReactNode;
  className?: string;
  variant?: AuthCardVariant;
};

const variantConfig = {
  desktop: {
    nodeId: "41418:10098",
    name: "Frame 1618873994",
    titleClass:
      "font-heading text-2xl font-bold leading-9 tracking-normal text-[#fdfdfd]",
    shellClass: "gap-6 px-6 py-10",
  },
  mobile: {
    nodeId: "41424:3366",
    name: "Login Card",
    titleClass:
      "text-xl font-bold leading-[34px] tracking-[-0.4px] text-[#fdfdfd]",
    shellClass: "gap-4 px-4 py-8",
  },
} as const;

export function AuthCard({
  title,
  children,
  className,
  variant = "mobile",
}: AuthCardProps) {
  const config = variantConfig[variant];

  return (
    <div
      data-node-id={config.nodeId}
      data-name={config.name}
      className={cn(
        "relative z-10 flex w-full flex-col items-center rounded-2xl border border-[#181d27] bg-black/20 backdrop-blur-[20px]",
        config.shellClass,
        className,
      )}
    >
      <Logo href={null} />
      <h1 className={cn("text-center whitespace-nowrap", config.titleClass)}>
        {title}
      </h1>
      {children}
    </div>
  );
}
