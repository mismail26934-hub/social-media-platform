import { AuthBackground } from "@/components/auth/AuthBackground";
import { AuthFormCenter } from "@/components/auth/AuthFormCenter";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="relative min-h-svh bg-black">
      <AuthBackground />

      {/* Mobile */}
      <div
        data-node-id="41423:14705"
        data-name="Init"
        className="auth-page-init relative z-10 mx-auto flex w-full max-w-[393px] items-center justify-center px-4 py-10 md:hidden"
      >
        <AuthFormCenter className="w-full max-w-[345px]">
          <RegisterForm variant="mobile" />
        </AuthFormCenter>
      </div>

      {/* Desktop — card only; glow is fixed to viewport */}
      <div
        data-node-id="41418:10133"
        data-name="Init"
        className="auth-page-init-desktop relative z-10 mx-auto hidden w-full md:block"
      >
        <div
          data-node-id="41418:10100"
          data-name="_Page Login"
          className="auth-page-login relative flex items-center justify-center px-4"
        >
          <AuthFormCenter className="relative z-10 w-[446px] max-w-full">
            <RegisterForm variant="desktop" />
          </AuthFormCenter>
        </div>
      </div>
    </div>
  );
}
