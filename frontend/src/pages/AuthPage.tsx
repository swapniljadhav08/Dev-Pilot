import { AuthForms } from "@/components/auth/AuthForms";
import { Logo } from "@/components/shared/Logo";

export function AuthPage() {
  return (
    <div className="dark flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="absolute inset-0 bg-gradient-hero opacity-40" />
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Logo compact />
          <h1 className="text-3xl font-semibold tracking-tight">Welcome back to the future of development.</h1>
          <p className="text-sm text-muted-foreground">Sign in to your DevPilot OS workspace.</p>
        </div>
        <div className="surface-panel p-6 shadow-soft">
          <AuthForms />
        </div>
      </div>
    </div>
  );
}
