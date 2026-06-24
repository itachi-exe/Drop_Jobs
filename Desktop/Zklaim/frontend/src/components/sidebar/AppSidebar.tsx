import { Command, PanelLeftClose, PanelLeftOpen, Radio, UserRound, Wallet, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { appRoutes, navigateTo } from "@/lib/app-navigation";
import { cn } from "@/lib/utils";

type AppSidebarProps = {
  activePath: string;
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
};

type SidebarNavProps = {
  activePath: string;
  collapsed: boolean;
  onNavigate?: () => void;
};

function SidebarNav({ activePath, collapsed, onNavigate }: SidebarNavProps) {
  return (
    <nav className="mt-6 space-y-1">
      {appRoutes.map((route) => {
        const Icon = route.icon;
        const active = activePath === route.path;

        return (
          <button
            type="button"
            key={route.path}
            onClick={() => {
              if (route.comingSoon) return;
              navigateTo(route.path);
              onNavigate?.();
            }}
            className={cn(
              "flex h-10 w-full items-center gap-3 rounded-md border px-3 text-sm transition",
              active
                ? "border-action/45 bg-action/10 text-white shadow-[0_0_22px_rgba(94,106,210,0.22)]"
                : "border-transparent text-muted hover:border-line-700 hover:bg-white/[0.035] hover:text-white",
              collapsed && "justify-center px-0"
            )}
            title={collapsed ? route.label : undefined}
          >
            <Icon size={17} />
            {!collapsed && <span>{route.label}</span>}
            {!collapsed && route.comingSoon && (
              <span className="ml-auto rounded border border-line-700 px-1.5 py-0.5 font-mono text-[9px] text-muted">
                Soon
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="mt-auto space-y-2 border-t border-line-700 pt-3">
      <div className={cn("flex items-center gap-3 rounded-md border border-verify-500/25 bg-verify-500/10 p-2", collapsed && "justify-center")}>
        <Radio size={16} className="text-verify-400" />
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">Network Status</p>
            <p className="truncate font-mono text-[11px] text-verify-400">Stellar testnet online</p>
          </div>
        )}
      </div>
      <button className={cn("flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm text-muted hover:bg-white/[0.04] hover:text-white", collapsed && "justify-center px-0")}>
        <Wallet size={16} />
        {!collapsed && <span>Wallet</span>}
      </button>
      <div className={cn("flex items-center gap-3 rounded-md border border-line-700 bg-white/[0.025] p-2", collapsed && "justify-center")}>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-action to-compute-400 text-xs font-semibold">
          IK
        </span>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">IGON</p>
            <p className="truncate font-mono text-[11px] text-muted">demo@zklaim.local</p>
          </div>
        )}
      </div>
      <button className={cn("flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm text-muted hover:bg-white/[0.04] hover:text-white", collapsed && "justify-center px-0")}>
        <UserRound size={16} />
        {!collapsed && <span>Profile</span>}
      </button>
      <div className={cn("flex h-9 items-center gap-3 rounded-md px-3 text-sm text-muted", collapsed && "justify-center px-0")}>
        <Command size={16} />
        {!collapsed && (
          <>
            <span>Command</span>
            <span className="ml-auto rounded border border-line-700 px-1.5 py-0.5 font-mono text-[10px]">K</span>
          </>
        )}
      </div>
    </div>
  );
}

export function AppSidebar({ activePath, collapsed, onToggle, mobileOpen, onMobileClose }: AppSidebarProps) {
  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.24, ease: "easeInOut" }}
        className="fixed inset-y-0 left-0 z-40 hidden border-r border-line-700 bg-black/70 backdrop-blur-xl md:block"
      >
        <div className="flex h-full flex-col p-3">
          <div className="flex h-12 items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigateTo("/app/dashboard")}
              className="flex min-w-0 items-center gap-3 rounded-md px-2 text-left"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-md border border-action/40 bg-action/15 text-sm font-semibold text-white">
                Z
              </span>
              {!collapsed && <span className="font-semibold tracking-tight text-white">ZKlaim</span>}
            </button>
            <button
              type="button"
              onClick={onToggle}
              className="grid size-8 place-items-center rounded-md border border-line-700 bg-white/[0.03] text-muted transition hover:text-white"
              aria-label="Toggle sidebar"
            >
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          </div>
          <SidebarNav activePath={activePath} collapsed={collapsed} />
          <SidebarFooter collapsed={collapsed} />
        </div>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="md:hidden">
            <motion.div
              key="mobile-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onMobileClose}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-nav-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-line-700 bg-black/70 backdrop-blur-xl"
            >
              <div className="flex h-full flex-col p-3">
                <div className="flex h-12 items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigateTo("/app/dashboard");
                      onMobileClose();
                    }}
                    className="flex min-w-0 items-center gap-3 rounded-md px-2 text-left"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-md border border-action/40 bg-action/15 text-sm font-semibold text-white">
                      Z
                    </span>
                    <span className="font-semibold tracking-tight text-white">ZKlaim</span>
                  </button>
                  <button
                    type="button"
                    onClick={onMobileClose}
                    className="grid size-8 place-items-center rounded-md border border-line-700 bg-white/[0.03] text-muted transition hover:text-white"
                    aria-label="Close menu"
                  >
                    <X size={16} />
                  </button>
                </div>
                <SidebarNav activePath={activePath} collapsed={false} onNavigate={onMobileClose} />
                <SidebarFooter collapsed={false} />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
