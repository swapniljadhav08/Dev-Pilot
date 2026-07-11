import { Button } from "@/components/ui/button";
import { AppLink } from "@/lib/navigation";
import { Logo } from "@/components/shared/Logo";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <AppLink href="/" className="flex items-center gap-2">
          <Logo compact />
          <span className="text-sm font-semibold tracking-tight">DevPilot</span>
        </AppLink>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#product" className="hover:text-foreground">Product</a>
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#workflow" className="hover:text-foreground">Workflow</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <a href="#docs" className="hover:text-foreground">Docs</a>
        </nav>
        <div className="flex items-center gap-2">
          <AppLink href="/auth">
            <Button variant="ghost" size="sm">Log In</Button>
          </AppLink>
          <AppLink href="/auth">
            <Button size="sm" className="bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
              Get Started
            </Button>
          </AppLink>
        </div>
      </div>
    </header>
  );
}
