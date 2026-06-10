import { useEffect, useRef, useState } from "react";
import loginBackground from "../../assets/loginImage.svg";
import logoHeader from "../../assets/NavHeader.svg";
import { LoginForm } from "./_components/loginForm";
import { RegisterForm } from "./_components/registerForm";

type AuthMode = "login" | "register";
type AnimationPhase = "idle" | "leaving" | "entering";

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [phase, setPhase] = useState<AnimationPhase>("idle");
  const [direction, setDirection] = useState<1 | -1>(1);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const activeTimers = timers.current;
    return () => activeTimers.forEach(window.clearTimeout);
  }, []);

  function changeMode(nextMode: AuthMode) {
    if (mode === nextMode || phase !== "idle") return;

    const nextDirection = nextMode === "register" ? 1 : -1;
    setDirection(nextDirection);
    setPhase("leaving");

    timers.current.push(
      window.setTimeout(() => {
        setMode(nextMode);
        setPhase("entering");

        timers.current.push(window.setTimeout(() => setPhase("idle"), 360));
      }, 210),
    );
  }

  const animationClass =
    phase === "leaving"
      ? direction === 1
        ? "auth-panel-leave-left"
        : "auth-panel-leave-right"
      : phase === "entering"
        ? direction === 1
          ? "auth-panel-enter-right"
          : "auth-panel-enter-left"
        : "";

  return (
    <main className="flex min-h-screen w-full overflow-hidden bg-[#f8f9fb]">
      <section className="relative hidden min-h-screen flex-1 overflow-hidden lg:block">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src={loginBackground}
          alt=""
        />
        <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(18,32,104,0.02),rgba(4,12,50,0.18))]" />
      </section>

      <section className="relative flex min-h-screen w-full items-center justify-center bg-[#fbfcfe] px-5 py-8 sm:px-10 lg:w-[clamp(31rem,36vw,38rem)] lg:flex-none">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#3448bd] via-[#7282eb] to-[#3448bd] lg:hidden" />

        <div className="w-full max-w-92">
          <div className="mb-8 flex justify-center">
            <img className="h-10 w-auto" src={logoHeader} alt="HelpDesk" />
          </div>

          <div
            className={animationClass}
            aria-live="polite"
            aria-busy={phase !== "idle"}
          >
            {mode === "login" ? (
              <LoginForm onCreateAccount={() => changeMode("register")} />
            ) : (
              <RegisterForm onBackToLogin={() => changeMode("login")} />
            )}
          </div>

          <p className="mt-6 text-center text-xs text-[#9398a3]">
            Suporte simples, rápido e organizado.
          </p>
        </div>
      </section>
    </main>
  );
}
