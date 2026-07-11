import { AppLink } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="border-t border-border py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-hero p-12 text-center">
          <div className="absolute inset-0 grid-bg opacity-40" />
          <div className="relative">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              The operating system your engineering org deserves.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Get your team on DevPilot in minutes. No card required.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <AppLink href="/auth">
                <Button size="lg" className="gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
                  Start for Free <ArrowRight className="h-4 w-4" />
                </Button>
              </AppLink>
              <Button size="lg" variant="outline" className="border-border bg-surface/50">Talk to sales</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
