import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Settings, User, Mail, Globe, Save, Loader2, Shield } from "lucide-react";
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
