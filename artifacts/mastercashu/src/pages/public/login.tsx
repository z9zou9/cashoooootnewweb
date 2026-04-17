import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Coins, Loader2, Mail, Lock, ArrowRight, Sparkles } from "lucide-react";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  PopBackground,
  PopPanel,
  PopButton,
  PopInput,
  PopBadge,
} from "@/components/playful/primitives";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login: setAuthContext } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginValues) => {
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          if (data.token && data.user) {
            setAuthContext(data.user, data.token);
            toast({ title: "Welcome back!", description: "You have successfully logged in." });
            setLocation("/dashboard");
          }
        },
        onError: (error: any) => {
          toast({
            variant: "destructive",
            title: "Login failed",
            description: error.error?.message || "Invalid credentials. Please try again.",
          });
        },
      },
    );
  };

  return (
    <PopBackground>
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <Link href="/">
              <div className="inline-flex items-center gap-3 cursor-pointer">
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="w-12 h-12 rounded-full bg-[#FFD166] border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
                >
                  <Coins className="h-6 w-6 text-[#1A1A1A]" />
                </motion.div>
                <span className="text-2xl font-black tracking-tight">MasterCashu</span>
              </div>
            </Link>
          </div>

          <PopPanel color="cream" shadow={10} rounded="3xl" className="p-8">
            <div className="text-center mb-7">
              <PopBadge color="mint" rotate={-3}>
                <Sparkles className="h-3 w-3" /> Welcome back
              </PopBadge>
              <h1 className="text-3xl font-black uppercase tracking-tight mt-4">Log In & Earn</h1>
              <p className="mt-2 text-[#1A1A1A]/70 font-semibold">
                Enter your details to keep stacking those coins.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm font-black uppercase tracking-wide mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
                  <PopInput
                    type="email"
                    placeholder="you@example.com"
                    className="pl-12"
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-sm font-bold text-[#FF5A5F]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-black uppercase tracking-wide">Password</label>
                  <a href="#" className="text-xs font-bold text-[#118AB2] hover:underline">
                    Forgot?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
                  <PopInput
                    type="password"
                    placeholder="••••••••"
                    className="pl-12"
                    {...register("password")}
                  />
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm font-bold text-[#FF5A5F]">{errors.password.message}</p>
                )}
              </div>

              <PopButton
                type="submit"
                color="coral"
                size="lg"
                fullWidth
                disabled={loginMutation.isPending}
                shadow={8}
                rounded="2xl"
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </PopButton>
            </form>

            <div className="mt-6 pt-6 border-t-[3px] border-dashed border-black/20 text-center">
              <span className="font-semibold text-[#1A1A1A]/70">No account yet? </span>
              <Link href="/register" className="font-black text-[#FF5A5F] hover:underline">
                Create one — it's free
              </Link>
            </div>
          </PopPanel>
        </motion.div>
      </div>
    </PopBackground>
  );
}
