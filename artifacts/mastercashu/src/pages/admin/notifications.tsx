import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Search,
  Users,
  User,
  Globe,
  CheckCircle2,
  X,
  Bell,
  AlertCircle,
  Megaphone,
  Info,
} from "lucide-react";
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

type SearchUser = { id: number; username: string; email: string };
type NotificationType = "info" | "success" | "warning" | "announcement";
type Audience = "all" | "users" | "global";

function getApiBase() {
  const base = (import.meta.env.VITE_API_URL as string | undefined) || "/api";
  return base.replace(/\/$/, "");
}

function authHeaders() {
  const token = localStorage.getItem("mastercashu_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const TYPE_META: Record<
  NotificationType,
  { label: string; bg: string; fg: string; icon: typeof Info }
> = {
  info: { label: "Info", bg: "#118AB2", fg: "#FFFFFF", icon: Info },
  success: { label: "Success", bg: "#00D1B2", fg: "#1A1A1A", icon: CheckCircle2 },
  warning: { label: "Warning", bg: "#FFD166", fg: "#1A1A1A", icon: AlertCircle },
  announcement: {
    label: "Announcement",
    bg: "#FF5A5F",
    fg: "#FFFFFF",
    icon: Megaphone,
  },
};

const AUDIENCE_META: Record<
  Audience,
  { label: string; description: string; icon: typeof User; color: string }
> = {
  users: {
    label: "Specific users",
    description: "Send to selected accounts only",
    icon: User,
    color: "#118AB2",
  },
  all: {
    label: "All users",
    description: "Insert one notification per user (personal inbox)",
    icon: Users,
    color: "#00D1B2",
  },
  global: {
    label: "Global broadcast",
    description: "One announcement visible to everyone",
    icon: Globe,
    color: "#FF5A5F",
  },
};

export default function AdminNotifications() {
  const { toast } = useToast();

  const [audience, setAudience] = useState<Audience>("users");
  const [type, setType] = useState<NotificationType>("info");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<SearchUser[]>([]);
  const selectedIds = useMemo(() => new Set(selected.map((u) => u.id)), [selected]);

  const [submitting, setSubmitting] = useState(false);

  // Debounced search
  useEffect(() => {
    if (audience !== "users") return;
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `${getApiBase()}/admin/users/search?q=${encodeURIComponent(query)}&limit=20`,
          { headers: authHeaders() },
        );
        if (!res.ok) {
          setResults([]);
          return;
        }
        const data = (await res.json()) as { users: SearchUser[] };
        setResults(data.users ?? []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query, audience]);

  const toggleUser = (u: SearchUser) => {
    setSelected((prev) =>
      prev.some((x) => x.id === u.id)
        ? prev.filter((x) => x.id !== u.id)
        : [...prev, u],
    );
  };

  const canSubmit =
    title.trim().length > 0 &&
    message.trim().length > 0 &&
    !submitting &&
    (audience !== "users" || selected.length > 0);

  const onSend = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        title: title.trim(),
        message: message.trim(),
        type,
      };
      if (audience === "all") body.targetAll = true;
      else if (audience === "users")
        body.targetUserIds = selected.map((u) => u.id);
      else body.targetGlobal = true;

      const res = await fetch(`${getApiBase()}/admin/notifications`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error ?? "Failed to send");
      }
      const data = (await res.json()) as { recipientCount: number };

      const summary =
        audience === "global"
          ? "Broadcast sent to everyone"
          : audience === "all"
            ? `Sent to ${data.recipientCount} user${data.recipientCount === 1 ? "" : "s"}`
            : `Sent to ${selected.length} user${selected.length === 1 ? "" : "s"}`;

      toast({ title: "Notification sent", description: summary });

      setTitle("");
      setMessage("");
      setSelected([]);
      setQuery("");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      toast({ variant: "destructive", title: "Failed to send", description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const TypeIcon = TYPE_META[type].icon;

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={popItemVariants} className="flex items-center gap-3">
        <div className="rounded-2xl border-[3px] border-[#1A1A1A] bg-[#FFD166] p-3 shadow-[4px_4px_0_0_#1A1A1A]">
          <Bell className="h-6 w-6 text-[#1A1A1A]" />
        </div>
        <div>
          <PopHeading level={1}>Notifications</PopHeading>
          <p className="text-sm text-[#1A1A1A]/70">
            Send messages to one user, many users, or broadcast to everyone.
          </p>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <motion.div variants={popItemVariants}>
          <PopPanel className="space-y-6 p-6">
            {/* Audience picker */}
            <div className="space-y-3">
              <label className="text-sm font-bold uppercase tracking-wide text-[#1A1A1A]">
                Audience
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(AUDIENCE_META) as Audience[]).map((key) => {
                  const meta = AUDIENCE_META[key];
                  const Icon = meta.icon;
                  const active = audience === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAudience(key)}
                      data-testid={`audience-${key}`}
                      className={`group rounded-2xl border-[3px] border-[#1A1A1A] p-4 text-left transition-all ${
                        active
                          ? "shadow-[6px_6px_0_0_#1A1A1A] -translate-y-0.5"
                          : "shadow-[3px_3px_0_0_#1A1A1A] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#1A1A1A]"
                      }`}
                      style={{ backgroundColor: active ? meta.color : "#FFFDF7" }}
                    >
                      <div className="flex items-center gap-2">
                        <Icon
                          className="h-5 w-5"
                          style={{
                            color: active ? "#FFFFFF" : "#1A1A1A",
                          }}
                        />
                        <span
                          className="font-extrabold"
                          style={{ color: active ? "#FFFFFF" : "#1A1A1A" }}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p
                        className="mt-1 text-xs"
                        style={{
                          color: active ? "#FFFFFF" : "#1A1A1A",
                          opacity: active ? 0.9 : 0.7,
                        }}
                      >
                        {meta.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* User search (only for "users") */}
            <AnimatePresence initial={false}>
              {audience === "users" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 overflow-hidden"
                >
                  <label className="text-sm font-bold uppercase tracking-wide text-[#1A1A1A]">
                    Recipients
                  </label>

                  {selected.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selected.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => toggleUser(u)}
                          className="inline-flex items-center gap-1 rounded-full border-[2px] border-[#1A1A1A] bg-[#00D1B2] px-3 py-1 text-xs font-bold text-[#1A1A1A] shadow-[2px_2px_0_0_#1A1A1A] hover:translate-y-[-1px] hover:shadow-[3px_3px_0_0_#1A1A1A]"
                          data-testid={`chip-user-${u.id}`}
                        >
                          {u.username}
                          <X className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1A1A1A]/60" />
                    <PopInput
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search by username or email"
                      className="pl-9"
                      data-testid="user-search"
                    />
                  </div>

                  <div className="max-h-64 overflow-y-auto rounded-xl border-[2px] border-[#1A1A1A] bg-[#FFFDF7]">
                    {searching && (
                      <div className="p-3 text-center text-sm text-[#1A1A1A]/60">
                        Searching…
                      </div>
                    )}
                    {!searching && results.length === 0 && (
                      <div className="p-3 text-center text-sm text-[#1A1A1A]/60">
                        No users found
                      </div>
                    )}
                    {!searching &&
                      results.map((u) => {
                        const checked = selectedIds.has(u.id);
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => toggleUser(u)}
                            data-testid={`user-row-${u.id}`}
                            className={`flex w-full items-center justify-between gap-3 border-b-[2px] border-[#1A1A1A]/10 px-3 py-2 text-left text-sm transition-colors hover:bg-[#FFD166]/30 ${
                              checked ? "bg-[#00D1B2]/20" : ""
                            }`}
                          >
                            <div>
                              <div className="font-bold text-[#1A1A1A]">
                                {u.username}
                              </div>
                              <div className="text-xs text-[#1A1A1A]/60">
                                {u.email}
                              </div>
                            </div>
                            <div
                              className={`flex h-5 w-5 items-center justify-center rounded border-[2px] border-[#1A1A1A] ${
                                checked ? "bg-[#00D1B2]" : "bg-white"
                              }`}
                            >
                              {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Type picker */}
            <div className="space-y-3">
              <label className="text-sm font-bold uppercase tracking-wide text-[#1A1A1A]">
                Style
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TYPE_META) as NotificationType[]).map((key) => {
                  const meta = TYPE_META[key];
                  const Icon = meta.icon;
                  const active = type === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setType(key)}
                      data-testid={`type-${key}`}
                      className={`inline-flex items-center gap-1.5 rounded-full border-[2px] border-[#1A1A1A] px-3 py-1.5 text-xs font-bold transition-all ${
                        active
                          ? "shadow-[3px_3px_0_0_#1A1A1A] -translate-y-0.5"
                          : "shadow-[2px_2px_0_0_#1A1A1A] hover:-translate-y-0.5"
                      }`}
                      style={{
                        backgroundColor: active ? meta.bg : "#FFFDF7",
                        color: active ? meta.fg : "#1A1A1A",
                      }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title + message */}
            <div className="space-y-3">
              <label className="text-sm font-bold uppercase tracking-wide text-[#1A1A1A]">
                Title
              </label>
              <PopInput
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                placeholder="Short headline"
                data-testid="notification-title"
              />
              <div className="text-right text-xs text-[#1A1A1A]/60">
                {title.length}/200
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold uppercase tracking-wide text-[#1A1A1A]">
                Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={2000}
                placeholder="Write the message users will see…"
                rows={5}
                data-testid="notification-message"
                className="w-full rounded-2xl border-[3px] border-[#1A1A1A] bg-[#FFFDF7] p-3 text-sm shadow-[3px_3px_0_0_#1A1A1A] outline-none transition focus:-translate-y-0.5 focus:shadow-[5px_5px_0_0_#1A1A1A]"
              />
              <div className="text-right text-xs text-[#1A1A1A]/60">
                {message.length}/2000
              </div>
            </div>

            <div className="flex justify-end">
              <PopButton
                onClick={onSend}
                disabled={!canSubmit}
                data-testid="send-notification"
                className="bg-[#FF5A5F] text-white"
              >
                <Send className="mr-2 h-4 w-4" />
                {submitting ? "Sending…" : "Send notification"}
              </PopButton>
            </div>
          </PopPanel>
        </motion.div>

        {/* Live preview */}
        <motion.div variants={popItemVariants}>
          <PopPanel className="sticky top-6 space-y-4 p-6">
            <div className="flex items-center justify-between">
              <PopHeading level={3}>Preview</PopHeading>
              <PopBadge>{TYPE_META[type].label}</PopBadge>
            </div>

            <div className="rounded-2xl border-[3px] border-[#1A1A1A] bg-[#FFFDF7] p-4 shadow-[5px_5px_0_0_#1A1A1A]">
              <div className="flex items-start gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[2px] border-[#1A1A1A] shadow-[2px_2px_0_0_#1A1A1A]"
                  style={{ backgroundColor: TYPE_META[type].bg }}
                >
                  <TypeIcon
                    className="h-5 w-5"
                    style={{ color: TYPE_META[type].fg }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="break-words text-base font-extrabold text-[#1A1A1A]">
                    {title.trim() || "Notification title"}
                  </div>
                  <div className="mt-1 whitespace-pre-wrap break-words text-sm text-[#1A1A1A]/80">
                    {message.trim() || "Your message will appear here…"}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1 text-xs text-[#1A1A1A]/70">
              <div className="font-bold text-[#1A1A1A]">Audience</div>
              <div>{AUDIENCE_META[audience].description}</div>
              {audience === "users" && (
                <div className="pt-1">
                  <span className="font-bold text-[#1A1A1A]">
                    {selected.length}
                  </span>{" "}
                  user{selected.length === 1 ? "" : "s"} selected
                </div>
              )}
            </div>
          </PopPanel>
        </motion.div>
      </div>
    </motion.div>
  );
}
