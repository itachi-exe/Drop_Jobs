import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ModelsPage } from "@/components/cards/ModelsPage";
import { CommandPalette } from "@/components/command-palette/CommandPalette";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { PipelinePage } from "@/components/dashboard/PipelinePage";
import { AttestationDetailPage } from "@/components/explorer/AttestationDetailPage";
import { AttestationsPage } from "@/components/explorer/AttestationsPage";
import { ExplorerPage } from "@/components/explorer/ExplorerPage";
import { HistoryPage } from "@/components/history/HistoryPage";
import { AppSidebar } from "@/components/sidebar/AppSidebar";
import { HelpPage } from "@/components/settings/HelpPage";
import { SettingsPage } from "@/components/settings/SettingsPage";
import { ClaimsPage } from "@/components/tables/ClaimsPage";
import { AppTopBar } from "@/components/topbar/AppTopBar";
import { appRoutes, normalizeAppPath } from "@/lib/app-navigation";
import { ZklaimPipelineProvider } from "@/hooks/use-zklaim-pipeline";

type AppShellProps = {
  pathname: string;
};

export function AppShell({ pathname }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const activePath = normalizeAppPath(pathname);
  const sidebarPath = activePath.startsWith("/app/attestation/") ? "/app/attestations" : activePath;
  const title = useMemo(() => {
    if (activePath.startsWith("/app/attestation/")) {
      return "Attestation";
    }

    return appRoutes.find((route) => route.path === activePath)?.label ?? "Dashboard";
  }, [activePath]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [activePath]);

  return (
    <ZklaimPipelineProvider>
      <div className="min-h-screen bg-black text-white">
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_70%_0%,rgba(94,106,210,0.16),transparent_28rem),radial-gradient(circle_at_20%_20%,rgba(94,106,210,0.12),transparent_24rem)]" />
        <AppSidebar
          activePath={sidebarPath}
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />
        <div className={collapsed ? "relative md:pl-[76px]" : "relative md:pl-64"}>
          <AppTopBar title={title} onCommandOpen={() => setCommandOpen(true)} onMenuClick={() => setMobileNavOpen(true)} />
          <main className="p-4 md:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePath}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {renderPage(activePath)}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      </div>
    </ZklaimPipelineProvider>
  );
}

function renderPage(path: string) {
  if (path.startsWith("/app/attestation/")) {
    return <AttestationDetailPage id={path.split("/").pop() ?? "ATT-2048"} />;
  }

  switch (path) {
    case "/app/pipeline":
      return <PipelinePage />;
    case "/app/attestations":
      return <AttestationsPage />;
    case "/app/claims":
      return <ClaimsPage />;
    case "/app/models":
      return <ModelsPage />;
    case "/app/history":
      return <HistoryPage />;
    case "/app/explorer":
      return <ExplorerPage />;
    case "/app/settings":
      return <SettingsPage />;
    case "/app/help":
      return <HelpPage />;
    default:
      return <DashboardPage />;
  }
}
