import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Target,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Frame,
  KeyRound,
  Webhook,
  Hand,
  Star,
  Sparkles,
} from "lucide-react";
import {
  useListOfferwallsAdmin,
  useDeleteOfferwall,
  useCreateOfferwall,
  useUpdateOfferwall,
} from "@workspace/api-client-react";
import {
  PopPanel,
  PopInput,
  PopBadge,
  PopButton,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

type IntegrationType = "iframe" | "api" | "postback" | "manual";

const INTEGRATION_TYPES: { value: IntegrationType; label: string; Icon: any; tagline: string }[] = [
  { value: "iframe", label: "Iframe", Icon: Frame, tagline: "Embed the partner's wall via URL" },
  { value: "api", label: "API", Icon: KeyRound, tagline: "Pull offers using API key + secret" },
  { value: "postback", label: "Postback", Icon: Webhook, tagline: "Listen to server-to-server events" },
  { value: "manual", label: "Manual", Icon: Hand, tagline: "Curated offers added by hand" },
];

const PROVIDER_PRESETS: {
  name: string;
  category: string;
  integrationType: IntegrationType;
  iframeUrl?: string;
  postbackUrl?: string;
}[] = [
  { name: "CPX Research", category: "Surveys", integrationType: "iframe", iframeUrl: "https://offers.cpx-research.com/index.php?app_id={APP_ID}&ext_user_id={USER_ID}" },
  { name: "Bitlabs", category: "Surveys", integrationType: "iframe", iframeUrl: "https://web.bitlabs.ai/?token={APP_TOKEN}&uid={USER_ID}" },
  { name: "TheoremReach", category: "Surveys", integrationType: "iframe", iframeUrl: "https://theoremreach.com/respondent_entry/direct?api_key={API_KEY}&user_id={USER_ID}" },
  { name: "Pollfish", category: "Surveys", integrationType: "api" },
  { name: "AdGate Media", category: "Offers", integrationType: "iframe", iframeUrl: "https://wall.adgaterewards.com/{WALL_CODE}/{USER_ID}" },
  { name: "OfferToro", category: "Offers", integrationType: "iframe", iframeUrl: "https://www.offertoro.com/ifr/show/{WALL_ID}/{USER_ID}/{PUB_ID}" },
  { name: "AdGem", category: "Offers", integrationType: "api" },
  { name: "Lootably", category: "Offers", integrationType: "iframe", iframeUrl: "https://wall.lootably.com/?placementID={PLACEMENT_ID}&sid={USER_ID}" },
  { name: "RevenueUniverse", category: "Offers", integrationType: "iframe", iframeUrl: "https://www.revenueuniverse.com/walls/show/{WALL_ID}?uid={USER_ID}" },
  { name: "ayeT-Studios", category: "Offers", integrationType: "iframe", iframeUrl: "https://www.ayet-studios.com/offers/standard_offerwall/{APP_ID}?external_identifier={USER_ID}" },
  { name: "Custom Network", category: "Custom", integrationType: "iframe" },
];

type FormState = {
  name: string;
  logo: string;
  description: string;
  integrationType: IntegrationType;
  iframeUrl: string;
  apiKey: string;
  secretKey: string;
  wallId: string;
  postbackUrl: string;
  status: boolean;
  featured: boolean;
  category: string;
  displayPriority: string;
  geoTargeting: string;
  deviceTargeting: string;
  adminNotes: string;
};

const EMPTY: FormState = {
  name: "",
  logo: "",
  description: "",
  integrationType: "iframe",
  iframeUrl: "",
  apiKey: "",
  secretKey: "",
  wallId: "",
  postbackUrl: "",
  status: true,
  featured: false,
  category: "",
  displayPriority: "0",
  geoTargeting: "",
  deviceTargeting: "",
  adminNotes: "",
};

export default function AdminOfferwalls() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);

  const { data, isLoading } = useListOfferwallsAdmin({
    query: { enabled: true, queryKey: ["admin-offerwalls"] } as any,
  });
  const deleteOfferwall = useDeleteOfferwall();
  const createOfferwall = useCreateOfferwall();
  const updateOfferwall = useUpdateOfferwall();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const offerwalls = data || [];
  const filtered = offerwalls.filter((w: any) => w.name.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this offerwall?")) {
      deleteOfferwall.mutate(
        { id },
        {
          onSuccess: () => {
            toast({ title: "Offerwall deleted" });
            queryClient.invalidateQueries({ queryKey: ["admin-offerwalls"] });
          },
        },
      );
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setDialogOpen(true);
  };

  const openEdit = (w: any) => {
    setEditingId(w.id);
    setForm({
      name: w.name || "",
      logo: w.logo || "",
      description: w.description || "",
      integrationType: (w.integrationType || "iframe") as IntegrationType,
      iframeUrl: w.iframeUrl || "",
      apiKey: w.apiKey || "",
      secretKey: w.secretKey || "",
      wallId: w.wallId || "",
      postbackUrl: w.postbackUrl || "",
      status: !!w.status,
      featured: !!w.featured,
      category: w.category || "",
      displayPriority: String(w.displayPriority ?? 0),
      geoTargeting: Array.isArray(w.geoTargeting) ? w.geoTargeting.join(", ") : "",
      deviceTargeting: Array.isArray(w.deviceTargeting) ? w.deviceTargeting.join(", ") : "",
      adminNotes: w.adminNotes || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }

    // When editing, send "" so the server clears the field. When creating,
    // omit empties so we don't send unnecessary nulls.
    const emptyVal: any = editingId ? "" : undefined;
    const str = (v: string) => (v.trim() ? v.trim() : emptyVal);

    const payload: any = {
      name: form.name.trim(),
      logo: str(form.logo),
      description: str(form.description),
      integrationType: form.integrationType,
      iframeUrl: str(form.iframeUrl),
      apiKey: str(form.apiKey),
      secretKey: str(form.secretKey),
      wallId: str(form.wallId),
      postbackUrl: str(form.postbackUrl),
      status: form.status,
      featured: form.featured,
      category: str(form.category),
      displayPriority: Number(form.displayPriority) || 0,
      geoTargeting: form.geoTargeting
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      deviceTargeting: form.deviceTargeting
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      adminNotes: str(form.adminNotes),
    };

    const onSuccess = () => {
      toast({ title: editingId ? "Offerwall updated" : "Offerwall added" });
      queryClient.invalidateQueries({ queryKey: ["admin-offerwalls"] });
      setDialogOpen(false);
    };
    const onError = (err: any) => {
      toast({ title: "Failed to save", description: err?.message || "Try again", variant: "destructive" });
    };

    if (editingId) {
      updateOfferwall.mutate({ id: editingId, data: payload }, { onSuccess, onError });
    } else {
      createOfferwall.mutate({ data: payload }, { onSuccess, onError });
    }
  };

  const isSaving = createOfferwall.isPending || updateOfferwall.isPending;

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div
        variants={popItemVariants}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Walls">
            <Target className="h-9 w-9 text-[#FF5A5F]" /> Offer
          </PopHeading>
          <p className="text-[#1A1A1A]/70 font-semibold mt-2">Manage earning partners and integrations.</p>
        </div>
        <PopButton color="coral" size="md" rounded="full" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Offerwall
        </PopButton>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
              <PopInput
                placeholder="Search offerwalls..."
                className="pl-12"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 w-full rounded-xl bg-[#FFFDF7] border-4 border-black animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto border-4 border-black rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-[#1A1A1A] text-white">
                  <tr>
                    <th className="px-4 py-4 font-black tracking-wide">Provider</th>
                    <th className="px-4 py-4 font-black tracking-wide">Integration</th>
                    <th className="px-4 py-4 font-black tracking-wide">Priority</th>
                    <th className="px-4 py-4 font-black tracking-wide">Status</th>
                    <th className="px-4 py-4 font-black tracking-wide text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((w: any, idx: number) => (
                    <tr
                      key={w.id}
                      className={`border-t-2 border-black hover:bg-[#FF5A5F]/15 transition-colors ${
                        idx % 2 === 0 ? "bg-[#FFFDF7]" : "bg-white"
                      }`}
                    >
                      <td className="px-4 py-4">
                        <div className="font-bold text-[#1A1A1A] flex items-center gap-2">
                          {w.logo ? (
                            <img
                              src={w.logo}
                              alt={w.name}
                              className="w-8 h-8 object-contain bg-white border-2 border-black rounded-md p-0.5"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-md bg-[#FFD166] border-2 border-black flex items-center justify-center text-xs font-black text-[#1A1A1A]">
                              {w.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <div>{w.name}</div>
                            {w.featured && (
                              <div className="text-[10px] font-black uppercase text-[#FF5A5F] flex items-center gap-1">
                                <Star className="h-3 w-3 fill-current" /> Featured
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 uppercase text-xs font-black tracking-wider text-[#1A1A1A]/70">
                        {w.integrationType}
                      </td>
                      <td className="px-4 py-4 font-mono font-bold">{w.displayPriority}</td>
                      <td className="px-4 py-4">
                        <PopBadge color={w.status ? "mint" : "coral"}>
                          {w.status ? "Active" : "Inactive"}
                        </PopBadge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEdit(w)}
                            title="Edit"
                            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-[#118AB2] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(w.id)}
                            title="Delete"
                            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-[#FF5A5F] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7]">
                        No offerwalls found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </PopPanel>
      </motion.div>

      <OfferwallDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingId={editingId}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        isSaving={isSaving}
      />
    </motion.div>
  );
}

function OfferwallDialog({
  open,
  onOpenChange,
  editingId,
  form,
  setForm,
  onSubmit,
  isSaving,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editingId: number | null;
  form: FormState;
  setForm: (f: FormState) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSaving: boolean;
}) {
  const [presetSearch, setPresetSearch] = useState("");

  useEffect(() => {
    if (!open) setPresetSearch("");
  }, [open]);

  const filteredPresets = useMemo(
    () =>
      PROVIDER_PRESETS.filter((p) =>
        p.name.toLowerCase().includes(presetSearch.toLowerCase()),
      ),
    [presetSearch],
  );

  const applyPreset = (p: typeof PROVIDER_PRESETS[number]) => {
    setForm({
      ...form,
      name: form.name || p.name,
      category: form.category || p.category,
      integrationType: p.integrationType,
      iframeUrl: p.iframeUrl ?? form.iframeUrl,
      postbackUrl: p.postbackUrl ?? form.postbackUrl,
    });
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm({ ...form, [key]: value });

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 p-3 sm:p-4 focus:outline-none"
        >
          <form
            onSubmit={onSubmit}
            className="rounded-2xl sm:rounded-3xl border-[4px] border-black bg-[#FFFDF7] shadow-[8px_8px_0_0_rgba(0,0,0,1)] max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="px-5 sm:px-7 py-4 border-b-[3px] border-black bg-[#FFD166] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <DialogPrimitive.Title className="text-lg sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  {editingId ? "Edit Offerwall" : "Add Offerwall"}
                </DialogPrimitive.Title>
                <p className="text-xs font-bold text-[#1A1A1A]/70 mt-1">
                  Connect any partner network — iframe, API, postback, or manual offers.
                </p>
              </div>
              <DialogPrimitive.Close
                aria-label="Close"
                className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
              >
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {!editingId && (
                <Section icon={Sparkles} title="Quick start: pick a network">
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1A1A1A]/60" />
                    <PopInput
                      placeholder="Search networks (CPX, Bitlabs, AdGate, …)"
                      className="pl-9 h-10"
                      value={presetSearch}
                      onChange={(e) => setPresetSearch(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {filteredPresets.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className="border-[3px] border-black rounded-full px-3 py-1.5 text-xs font-black uppercase tracking-wide bg-white shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:bg-[#FFD166] transition-all"
                      >
                        {p.name}
                      </button>
                    ))}
                    {filteredPresets.length === 0 && (
                      <span className="text-xs font-bold text-[#1A1A1A]/60">
                        No matching presets — fill the form manually below.
                      </span>
                    )}
                  </div>
                </Section>
              )}

              <Section icon={Target} title="Basics">
                <Field label="Name *" required>
                  <PopInput
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    placeholder="CPX Research"
                  />
                </Field>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Category">
                    <PopInput
                      value={form.category}
                      onChange={(e) => update("category", e.target.value)}
                      placeholder="Surveys / Offers / Tasks"
                    />
                  </Field>
                  <Field label="Logo URL">
                    <PopInput
                      value={form.logo}
                      onChange={(e) => update("logo", e.target.value)}
                      placeholder="https://…/logo.png"
                    />
                  </Field>
                </div>
                <Field label="Description">
                  <textarea
                    value={form.description}
                    onChange={(e) => update("description", e.target.value)}
                    rows={2}
                    placeholder="Short blurb shown to users on the earn page"
                    className="w-full border-[3px] border-black rounded-xl px-3 py-2 font-semibold focus:outline-none focus:ring-0 focus:bg-[#FFFDF7]"
                  />
                </Field>
              </Section>

              <Section icon={Frame} title="Integration type">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {INTEGRATION_TYPES.map(({ value, label, Icon, tagline }) => {
                    const active = form.integrationType === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => update("integrationType", value)}
                        className={`text-left border-[3px] border-black rounded-xl px-3 py-2 transition-all shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 ${
                          active ? "bg-[#1A1A1A] text-white" : "bg-white text-[#1A1A1A]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-black uppercase text-xs tracking-wide">
                          <Icon className="h-3.5 w-3.5" />
                          {label}
                        </div>
                        <div className={`text-[10px] font-semibold mt-1 ${active ? "text-white/80" : "text-[#1A1A1A]/60"}`}>
                          {tagline}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 space-y-3">
                  {form.integrationType === "iframe" && (
                    <Field
                      label="Iframe URL *"
                      hint="Use placeholders like {USER_ID}, {APP_ID}. They are replaced per user at runtime."
                    >
                      <PopInput
                        value={form.iframeUrl}
                        onChange={(e) => update("iframeUrl", e.target.value)}
                        placeholder="https://offers.example.com/wall?app_id=…&uid={USER_ID}"
                      />
                    </Field>
                  )}

                  {form.integrationType === "api" && (
                    <>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <Field label="API Key">
                          <PopInput
                            value={form.apiKey}
                            onChange={(e) => update("apiKey", e.target.value)}
                            placeholder="pk_live_…"
                          />
                        </Field>
                        <Field label="Secret Key">
                          <PopInput
                            value={form.secretKey}
                            onChange={(e) => update("secretKey", e.target.value)}
                            placeholder="sk_…"
                            type="password"
                          />
                        </Field>
                      </div>
                      <Field label="Wall / App ID" hint="Sometimes called Pub ID, Placement ID, or App Token.">
                        <PopInput
                          value={form.wallId}
                          onChange={(e) => update("wallId", e.target.value)}
                          placeholder="wall_12345"
                        />
                      </Field>
                    </>
                  )}

                  {form.integrationType === "postback" && (
                    <>
                      <Field
                        label="Postback URL"
                        hint="The URL the partner calls when a user completes an offer. Add this in the partner dashboard."
                      >
                        <PopInput
                          value={form.postbackUrl}
                          onChange={(e) => update("postbackUrl", e.target.value)}
                          placeholder="https://your-app.com/api/postback/{NETWORK}?uid={USER_ID}&amount={AMOUNT}&tx={TX_ID}"
                        />
                      </Field>
                      <Field label="Secret Key (optional)" hint="Used to sign/verify postback hashes.">
                        <PopInput
                          value={form.secretKey}
                          onChange={(e) => update("secretKey", e.target.value)}
                          placeholder="signing secret"
                          type="password"
                        />
                      </Field>
                    </>
                  )}

                  {form.integrationType === "manual" && (
                    <div className="rounded-xl border-[3px] border-dashed border-black/40 bg-white px-4 py-3 text-xs font-bold text-[#1A1A1A]/70">
                      Manual offerwalls have no automated integration. You will add and credit offers by hand.
                    </div>
                  )}
                </div>
              </Section>

              <Section icon={Star} title="Display & targeting">
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Display priority" hint="Lower numbers show first.">
                    <PopInput
                      type="number"
                      value={form.displayPriority}
                      onChange={(e) => update("displayPriority", e.target.value)}
                    />
                  </Field>
                  <Field label="Geo targeting" hint="Comma separated, e.g. US, CA, GB">
                    <PopInput
                      value={form.geoTargeting}
                      onChange={(e) => update("geoTargeting", e.target.value)}
                      placeholder="US, CA, GB"
                    />
                  </Field>
                </div>
                <Field label="Device targeting" hint="Comma separated, e.g. desktop, mobile, ios, android">
                  <PopInput
                    value={form.deviceTargeting}
                    onChange={(e) => update("deviceTargeting", e.target.value)}
                    placeholder="desktop, mobile"
                  />
                </Field>

                <div className="flex flex-wrap gap-3">
                  <ToggleChip
                    label="Active"
                    on={form.status}
                    onChange={(v) => update("status", v)}
                  />
                  <ToggleChip
                    label="Featured (top of list)"
                    on={form.featured}
                    onChange={(v) => update("featured", v)}
                  />
                </div>

                <Field label="Admin notes" hint="Internal only.">
                  <textarea
                    value={form.adminNotes}
                    onChange={(e) => update("adminNotes", e.target.value)}
                    rows={2}
                    placeholder="Notes for your team"
                    className="w-full border-[3px] border-black rounded-xl px-3 py-2 font-semibold focus:outline-none focus:bg-[#FFFDF7]"
                  />
                </Field>
              </Section>
            </div>

            <div className="px-5 sm:px-7 py-4 border-t-[3px] border-black bg-white flex items-center justify-end gap-2">
              <DialogPrimitive.Close asChild>
                <button
                  type="button"
                  className="border-[3px] border-black rounded-full px-4 py-2 text-xs font-black uppercase tracking-wide bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                >
                  Cancel
                </button>
              </DialogPrimitive.Close>
              <PopButton color="coral" size="md" rounded="full" type="submit" disabled={isSaving}>
                {isSaving ? "Saving…" : editingId ? "Save changes" : "Add offerwall"}
              </PopButton>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: any;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="inline-flex items-center gap-2">
        <div className="h-7 w-7 inline-flex items-center justify-center rounded-md border-[3px] border-black bg-[#FF5A5F] text-white shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <h3 className="font-black uppercase tracking-tight text-sm">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-black uppercase tracking-wider text-[#1A1A1A]/70">
        {label}
        {required && <span className="text-[#FF5A5F]"> *</span>}
      </span>
      {children}
      {hint && <span className="block text-[10px] font-semibold text-[#1A1A1A]/50">{hint}</span>}
    </label>
  );
}

function ToggleChip({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={`border-[3px] border-black rounded-full px-3 py-2 text-xs font-black uppercase tracking-wide transition-all shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 ${
        on ? "bg-[#00D1B2] text-[#1A1A1A]" : "bg-white text-[#1A1A1A]/70"
      }`}
    >
      <span
        className={`inline-block h-3 w-3 rounded-full border-[2px] border-black mr-2 align-middle ${
          on ? "bg-[#1A1A1A]" : "bg-white"
        }`}
      />
      {label}
    </button>
  );
}
