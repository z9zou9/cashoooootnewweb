import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Settings, User, Mail, Globe, Save, Loader2, Shield } from "lucide-react";
import { useUpdateProfile } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const profileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(20),
  country: z.string().optional(),
});

export default function Profile() {
  const { user, login: updateAuthUser, token } = useAuth();
  const { toast } = useToast();
  const updateProfile = useUpdateProfile();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: user?.username || "",
      country: user?.country || "",
    },
  });

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    updateProfile.mutate({ data: values }, {
      onSuccess: (updatedUser) => {
        toast({
          title: "Profile Updated",
          description: "Your profile has been updated successfully.",
        });
        if (token) {
          updateAuthUser(updatedUser, token);
        }
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Update Failed",
          description: error.error?.message || "Could not update profile.",
        });
      }
    });
  };

  if (!user) return null;

  return (
    <div className="space-y-8 pb-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Settings className="h-8 w-8 text-primary" /> Account Settings
        </h1>
        <p className="text-muted-foreground mt-1">Manage your profile and account preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <GlassCard className="p-6 text-center">
            <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-primary/50 shadow-lg shadow-primary/20">
              <AvatarImage src={user.avatar || ""} />
              <AvatarFallback className="text-2xl">{user.username.slice(0,2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <h3 className="font-bold text-lg text-white mb-1">{user.username}</h3>
            <p className="text-sm text-muted-foreground mb-4">{user.email}</p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
              <Shield className="h-3 w-3" /> Account Active
            </div>
          </GlassCard>
        </div>

        <div className="md:col-span-2 space-y-6">
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 border-b border-white/5 pb-4">
              <User className="h-5 w-5 text-primary" /> Profile Details
            </h3>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input className="pl-9 bg-background/50 border-white/10" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormItem>
                  <FormLabel>Email Address (Read-only)</FormLabel>
                  <FormControl>
                    <div className="relative opacity-60">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input value={user.email} readOnly className="pl-9 bg-background/50 border-white/10" />
                    </div>
                  </FormControl>
                  <p className="text-xs text-muted-foreground mt-1">Contact support to change your email address.</p>
                </FormItem>

                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="e.g. United States" className="pl-9 bg-background/50 border-white/10" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4 border-t border-white/5 flex justify-end">
                  <Button 
                    type="submit" 
                    className="bg-primary hover:bg-primary/90 text-white"
                    disabled={updateProfile.isPending || !form.formState.isDirty}
                  >
                    {updateProfile.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Save Changes
                  </Button>
                </div>
              </form>
            </Form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
