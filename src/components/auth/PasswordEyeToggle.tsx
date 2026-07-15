import { Eye, EyeOff } from "lucide-react";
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
        "absolute top-1/2 right-4 -translate-y-1/2 text-[#717680] opacity-80 transition-opacity hover:opacity-100",
        className,
      )}
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      data-name="eye"
    >
      {visible ? (
        <Eye className="size-5" aria-hidden strokeWidth={1.67} />
      ) : (
        <EyeOff className="size-5" aria-hidden strokeWidth={1.67} />
      )}
    </button>
  );
}
