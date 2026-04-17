import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Settings, User, Mail, Globe, Save, Loader2, Shield, Eye, Lock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUpdateProfile } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  PopPanel,
  PopButton,
  PopInput,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

const profileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(20),
  country: z.string().optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function Profile() {
  const { user, login: updateAuthUser, token } = useAuth();
  const { toast } = useToast();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();
  const hideFromLiveFeed = !!(user as any)?.hideFromLiveFeed;

  const togglePrivacy = () => {
    updateProfile.mutate(
      { data: { hideFromLiveFeed: !hideFromLiveFeed } as any },
      {
        onSuccess: (updatedUser) => {
          if (token) updateAuthUser(updatedUser as any, token);
          queryClient.invalidateQueries({ queryKey: ["live-conversions"] });
          queryClient.invalidateQueries({ queryKey: ["admin-live-conversions"] });
          toast({
            title: !hideFromLiveFeed ? "Privacy on" : "Privacy off",
            description: !hideFromLiveFeed
              ? "Your name will be hidden from the public live feed."
              : "Your completions will appear with your name in the live feed.",
          });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Could not update privacy setting" });
        },
      },
    );
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: user?.username || "",
      country: user?.country || "",
    },
  });

  const onSubmit = (values: ProfileValues) => {
    updateProfile.mutate(
      { data: values },
      {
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
        },
      },
    );
  };

  if (!user) return null;

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-4xl mx-auto"
    >
      <motion.div variants={popItemVariants}>
        <PopHeading className="text-3xl md:text-4xl flex items-center gap-3">
          <span className="inline-flex w-12 h-12 rounded-2xl bg-[#00D1B2] border-4 border-black items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
            <Settings className="h-6 w-6 text-white" />
          </span>
          Account Settings
        </PopHeading>
        <p className="text-[#1A1A1A]/70 font-semibold mt-2">
          Manage your profile and account preferences.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <motion.div variants={popItemVariants} className="md:col-span-1 space-y-6">
          <PopPanel color="yellow" shadow={8} rounded="2xl" className="p-6 text-center">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full border-4 border-black bg-white shadow-[6px_6px_0_0_rgba(0,0,0,1)] overflow-hidden flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-black text-[#1A1A1A]">
                  {user.username.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <h3 className="font-black text-lg text-[#1A1A1A] uppercase tracking-tight mb-1">
              {user.username}
            </h3>
            <p className="text-sm font-semibold text-[#1A1A1A]/70 mb-4 break-all">{user.email}</p>
            <PopBadge color="mint" rotate={-2}>
              <Shield className="h-3 w-3" /> Account Active
            </PopBadge>
          </PopPanel>
        </motion.div>

        <motion.div variants={popItemVariants} className="md:col-span-2 space-y-6">
          <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
            <h3 className="text-lg font-black uppercase tracking-tight mb-6 flex items-center gap-2 border-b-[3px] border-dashed border-black/20 pb-4">
              <User className="h-5 w-5 text-[#FF5A5F]" /> Profile Details
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm font-black uppercase tracking-wide mb-2">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
                  <PopInput className="pl-12" {...register("username")} />
                </div>
                {errors.username && (
                  <p className="mt-2 text-sm font-bold text-[#FF5A5F]">{errors.username.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-black uppercase tracking-wide mb-2">
                  Email Address (Read-only)
                </label>
                <div className="relative opacity-70">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
                  <PopInput value={user.email} readOnly className="pl-12" />
                </div>
                <p className="text-xs font-semibold text-[#1A1A1A]/60 mt-2">
                  Contact support to change your email address.
                </p>
              </div>

              <div>
                <label className="block text-sm font-black uppercase tracking-wide mb-2">
                  Country
                </label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
                  <PopInput
                    placeholder="e.g. United States"
                    className="pl-12"
                    {...register("country")}
                  />
                </div>
                {errors.country && (
                  <p className="mt-2 text-sm font-bold text-[#FF5A5F]">{errors.country.message}</p>
                )}
              </div>

              <div className="pt-4 border-t-[3px] border-dashed border-black/20">
                <h4 className="font-black uppercase tracking-wide text-sm mb-3 flex items-center gap-2">
                  {hideFromLiveFeed ? (
                    <Lock className="h-4 w-4 text-[#FF5A5F]" />
                  ) : (
                    <Eye className="h-4 w-4 text-[#118AB2]" />
                  )}
                  Live Feed Privacy
                </h4>
                <button
                  type="button"
                  onClick={togglePrivacy}
                  disabled={updateProfile.isPending}
                  className={`w-full flex items-center justify-between gap-4 border-[3px] border-black rounded-2xl p-4 shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all ${
                    hideFromLiveFeed ? "bg-[#1A1A1A] text-white" : "bg-[#FFD166] text-[#1A1A1A]"
                  }`}
                >
                  <div className="text-left">
                    <div className="font-black uppercase tracking-tight text-sm">
                      {hideFromLiveFeed ? "Hidden from live feed" : "Visible on live feed"}
                    </div>
                    <div className={`text-xs font-semibold mt-1 ${hideFromLiveFeed ? "text-white/70" : "text-[#1A1A1A]/70"}`}>
                      {hideFromLiveFeed
                        ? "Other users see your offers as 'Anonymous'. The offer name and network are still shown."
                        : "Your username appears next to your completed offers on the public live feed."}
                    </div>
                  </div>
                  <div
                    className={`relative h-7 w-12 shrink-0 rounded-full border-[3px] border-black ${
                      hideFromLiveFeed ? "bg-[#FF5A5F]" : "bg-white"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full border-2 border-black bg-white transition-transform ${
                        hideFromLiveFeed ? "translate-x-5 bg-[#1A1A1A]" : "translate-x-0"
                      }`}
                    />
                  </div>
                </button>
              </div>

              <div className="pt-4 border-t-[3px] border-dashed border-black/20 flex justify-end">
                <PopButton
                  type="submit"
                  color="coral"
                  size="md"
                  rounded="2xl"
                  shadow={6}
                  disabled={updateProfile.isPending || !isDirty}
                >
                  {updateProfile.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </PopButton>
              </div>
            </form>
          </PopPanel>
        </motion.div>
      </div>
    </motion.div>
  );
}
