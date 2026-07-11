import { LandingNav } from "@/components/landing/LandingNav";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Workflow } from "@/components/landing/Workflow";
import { CTA } from "@/components/landing/CTA";
import { LandingFooter } from "@/components/landing/Footer";

export function LandingPage() {
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <LandingNav />
      <main>
        <Hero />
        <Features />
        <Workflow />
        <CTA />
      </main>
      <LandingFooter />
    </div>
  );
}
