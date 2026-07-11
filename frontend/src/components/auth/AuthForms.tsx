import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Github, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useLogin, useRegister } from "@/hooks/queries/useAuth";
import { useAppRouter } from "@/lib/navigation";
import { ROUTES } from "@/lib/constants";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});
const registerSchema = loginSchema.extend({
  name: z.string().min(2, "Enter your name"),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export function AuthForms() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const router = useAppRouter();
  const login = useLogin();
  const register = useRegister();

  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const registerForm = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { name: "", email: "", password: "" } });

  async function onLogin(values: LoginValues) {
    try {
      await login.mutateAsync(values);
      toast.success("Welcome back");
      router.push(ROUTES.dashboard);
    } catch (e) {
      toast.error(getMessage(e, "Sign in failed"));
    }
  }
  async function onRegister(values: RegisterValues) {
    try {
      await register.mutateAsync(values);
      toast.success("Account created");
      router.push(ROUTES.dashboard);
    } catch (e) {
      toast.error(getMessage(e, "Registration failed"));
    }
  }

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="w-full">
      <TabsList className="grid w-full grid-cols-2 bg-transparent p-0">
        <TabsTrigger
          value="login"
          className="rounded-none border-b-2 border-transparent bg-transparent pb-3 data-[state=active]:border-violet data-[state=active]:text-violet"
        >
          Login
        </TabsTrigger>
        <TabsTrigger
          value="register"
          className="rounded-none border-b-2 border-transparent bg-transparent pb-3 data-[state=active]:border-violet data-[state=active]:text-violet"
        >
          Register
        </TabsTrigger>
      </TabsList>

      <TabsContent value="login" className="mt-6">
        <form className="space-y-4" onSubmit={loginForm.handleSubmit(onLogin)} noValidate>
          <Field icon={Mail} label="Email Address" placeholder="developer@devpilot.os"
            error={loginForm.formState.errors.email?.message} {...loginForm.register("email")} />
          <Field icon={Lock} label="Password" placeholder="••••••••" type="password"
            error={loginForm.formState.errors.password?.message} {...loginForm.register("password")}
            trailing={<a href="#" className="text-xs text-violet hover:underline">Forgot Password?</a>} />
          <Button type="submit" disabled={login.isPending}
            className="w-full gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
            {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Sign In to Workspace <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </form>
        <SocialAuth />
      </TabsContent>

      <TabsContent value="register" className="mt-6">
        <form className="space-y-4" onSubmit={registerForm.handleSubmit(onRegister)} noValidate>
          <Field label="Full Name" placeholder="Ada Lovelace"
            error={registerForm.formState.errors.name?.message} {...registerForm.register("name")} />
          <Field icon={Mail} label="Email Address" placeholder="developer@devpilot.os"
            error={registerForm.formState.errors.email?.message} {...registerForm.register("email")} />
          <Field icon={Lock} label="Password" placeholder="At least 6 characters" type="password"
            error={registerForm.formState.errors.password?.message} {...registerForm.register("password")} />
          <Button type="submit" disabled={register.isPending}
            className="w-full gap-2 bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-95">
            {register.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Create Workspace <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </form>
        <SocialAuth />
      </TabsContent>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        By continuing, you agree to our <a className="text-violet hover:underline" href="#">Terms of Service</a> and{" "}
        <a className="text-violet hover:underline" href="#">Privacy Policy</a>.
      </p>
    </Tabs>
  );
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ComponentType<{ className?: string }>;
  trailing?: React.ReactNode;
}
const Field = React.forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, icon: Icon, trailing, className, ...rest }, ref,
) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
        {trailing}
      </div>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />}
        <Input ref={ref} className={`h-10 bg-surface ${Icon ? "pl-9" : ""} ${className ?? ""}`} {...rest} />
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
});

function SocialAuth() {
  return (
    <>
      <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-widest text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> Or continue with <div className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className="border-border bg-surface"><Github className="mr-2 h-4 w-4" /> GitHub</Button>
        <Button type="button" variant="outline" className="border-border bg-surface">Google</Button>
      </div>
    </>
  );
}

function getMessage(e: unknown, fallback: string): string {
  if (e && typeof e === "object" && "response" in e) {
    const r = (e as { response?: { data?: { message?: string } } }).response;
    if (r?.data?.message) return r.data.message;
  }
  if (e instanceof Error) return e.message;
  return fallback;
}

// Ensure React import is present for JSX.forwardRef usage above.
import * as React from "react";
