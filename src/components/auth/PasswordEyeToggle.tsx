import Image from "next/image";
import { cn } from "@/lib/utils";

type PasswordEyeToggleProps = {
  visible: boolean;
  onToggle: () => void;
  className?: string;
};

export function PasswordEyeToggle({
  visible,
  onToggle,
  className,
}: PasswordEyeToggleProps) {
  return (
    <button
      type="button"
      className={cn(
        "absolute top-1/2 right-4 -translate-y-1/2 opacity-80 transition-opacity hover:opacity-100",
        className,
      )}
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      data-name="eye"
    >
      <Image
        src="/auth/eye.svg"
        alt=""
        width={20}
        height={20}
        className={cn("size-5", visible && "opacity-50")}
        aria-hidden
      />
    </button>
  );
}
