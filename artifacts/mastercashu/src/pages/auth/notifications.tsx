import { Bell, CheckCircle2, Info, AlertTriangle, Speaker } from "lucide-react";
import { useListNotifications } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Notifications() {
  const { data: notifications, isLoading } = useListNotifications({ query: { enabled: true } });

  const getIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle2 className="h-5 w-5 text-emerald-400" />;
      case "warning": return <AlertTriangle className="h-5 w-5 text-amber-400" />;
      case "announcement": return <Speaker className="h-5 w-5 text-primary" />;
      default: return <Info className="h-5 w-5 text-blue-400" />;
    }
  };

  const getBgClass = (type: string, read: boolean) => {
    if (read) return "bg-white/5 border-white/5 opacity-70";
    
    switch (type) {
      case "success": return "bg-emerald-500/10 border-emerald-500/20";
      case "warning": return "bg-amber-500/10 border-amber-500/20";
      case "announcement": return "bg-primary/10 border-primary/20 shadow-[0_0_15px_rgba(124,58,237,0.1)]";
      default: return "bg-blue-500/10 border-blue-500/20";
    }
  };

  return (
    <div className="space-y-8 pb-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Bell className="h-8 w-8 text-primary" /> Notifications
        </h1>
        <p className="text-muted-foreground mt-1">Stay updated with your account activity and platform news.</p>
      </div>

      <GlassCard className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full bg-white/5 rounded-lg" />)}
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`p-4 rounded-xl border flex gap-4 transition-colors ${getBgClass(notif.type, notif.read)}`}
              >
                <div className="mt-1 shrink-0">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className={`font-semibold ${notif.read ? 'text-white/80' : 'text-white'}`}>
                      {notif.title}
                    </h3>
                    <span className="text-xs text-muted-foreground shrink-0 whitespace-nowrap">
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 leading-relaxed ${notif.read ? 'text-muted-foreground/80' : 'text-muted-foreground'}`}>
                    {notif.message}
                  </p>
                </div>
                {!notif.read && (
                  <div className="shrink-0 flex items-center">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Bell className="h-12 w-12 opacity-20 mx-auto mb-4" />
            <p>You have no notifications right now.</p>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
