import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/lib/navigation";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-hero">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="relative mx-auto max-w-7xl px-6 pt-24 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur"
        >
          <Zap className="h-3.5 w-3.5 text-violet" />
          DevPilot OS v2.0 is now live
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mt-6 text-balance text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl"
        >
          The AI-First Operating System for
          <br />
          <span className="text-gradient-brand">Modern Software Teams</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg"
        >
          Unify your repositories, projects, and AI workflows in one intelligent workspace.
          Built for engineering teams that demand speed and precision.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
        >
          <AppLink href="/auth">
            <Button size="lg" className="gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
              Start for Free <ArrowRight className="h-4 w-4" />
            </Button>
          </AppLink>
          <Button size="lg" variant="outline" className="border-border bg-surface/50">
            Book a demo
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="mx-auto mt-16 max-w-5xl rounded-2xl border border-border bg-surface/50 p-2 shadow-soft backdrop-blur"
        >
          <div className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-warning/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/60" />
              <div className="mx-auto rounded bg-background px-3 py-1 text-xs text-muted-foreground font-mono">
                app.devpilot.io/workspace
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 bg-gradient-panel p-6 text-left">
              <div className="col-span-1 space-y-3">
                <div className="rounded-md bg-surface-2 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">Repositories</div>
                  <div className="mt-1 text-2xl font-semibold">14</div>
                </div>
                <div className="rounded-md bg-surface-2 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">Active PRs</div>
                  <div className="mt-1 text-2xl font-semibold">7</div>
                </div>
                <div className="rounded-md bg-surface-2 p-3">
                  <div className="text-[10px] uppercase text-muted-foreground">Deployments</div>
                  <div className="mt-1 text-2xl font-semibold">12</div>
                </div>
              </div>
              <div className="col-span-2 rounded-md bg-surface-2 p-4 font-mono text-[11px] text-muted-foreground">
                <div className="mb-2 text-xs font-semibold text-foreground">Active Code Snippets</div>
                <pre className="whitespace-pre-wrap leading-relaxed">
{`def analyze(request):
    prompt = build_prompt(request)
    result = devpilot.chat(prompt)
    return normalize(result)`}
                </pre>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
