import { Suspense } from "react";
import { AuthBackground } from "@/components/auth/AuthBackground";
import { AuthFormCenter } from "@/components/auth/AuthFormCenter";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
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
          <Suspense fallback={null}>
            <LoginForm variant="mobile" />
          </Suspense>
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
            <Suspense fallback={null}>
              <LoginForm variant="desktop" />
            </Suspense>
          </AuthFormCenter>
        </div>
      </div>
    </div>
  );
}
