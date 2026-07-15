/**
 * Viewport-fixed auth glow (zoom-stable).
 * Fills the browser window like cover backgrounds — not Figma artboard px.
 * Mobile: 41423:14706 · Desktop: 41418:9989
 */

function MobileGradientBlob() {
  return (
    <>
      <div
        className="auth-blob-primary auth-blob-primary-mobile absolute"
        data-node-id="41423:14707"
        data-name="Element"
      >
        <div className="absolute inset-[-12.19%_-10.53%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/auth/gradient-blob-primary-mobile.svg"
            alt=""
            className="block size-full max-w-none"
          />
        </div>
      </div>

      <div
        className="auth-blob-secondary auth-blob-secondary-mobile absolute flex items-center justify-center"
        data-node-id="41423:14708"
        style={{ containerType: "size" }}
      >
        <div className="flex-none h-[52.6779cqh] w-[47.3221cqh] rotate-[45.32deg]">
          <div className="relative size-full" data-name="Element">
            <div className="absolute inset-[-13.13%_-14.78%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/auth/gradient-blob-secondary-mobile.svg"
                alt=""
                className="block size-full max-w-none"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/** Full-viewport fixed background for login/register. */
export function AuthBackground() {
  return (
    <div className="auth-bg-fixed" aria-hidden>
      {/* Desktop — cover glow across entire viewport */}
      <div
        className="auth-bg-desktop hidden md:block"
        data-node-id="41418:9989"
        data-name="Gradient"
      />

      {/* Mobile — bottom glow */}
      <div className="auth-bg-mobile md:hidden">
        <div
          className="auth-gradient-frame auth-gradient-frame-mobile absolute overflow-hidden"
          data-node-id="41423:14706"
          data-name="Gradient"
        >
          <MobileGradientBlob />
        </div>
      </div>
    </div>
  );
}

/** Glow lives in AuthBackground; kept for older imports. */
export function DesktopAuthGradient() {
  return null;
}
