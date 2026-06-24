import { Bell, Command, Menu, Search, Wallet, Wifi } from "lucide-react";
import { useFreighterWallet } from "@/hooks/use-freighter-wallet";

type AppTopBarProps = {
  title: string;
  onCommandOpen: () => void;
  onMenuClick: () => void;
};

export function AppTopBar({ title, onCommandOpen, onMenuClick }: AppTopBarProps) {
  const wallet = useFreighterWallet();

  return (
    <header className="sticky top-0 z-30 border-b border-line-700 bg-black/55 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="grid size-9 shrink-0 place-items-center rounded-md border border-line-700 bg-white/[0.03] text-muted transition hover:text-white md:hidden"
            aria-label="Open menu"
          >
            <Menu size={16} />
          </button>
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Application</p>
            <h1 className="truncate text-lg font-semibold text-white">{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCommandOpen}
            className="hidden h-9 min-w-64 items-center justify-between gap-3 rounded-md border border-line-700 bg-white/[0.035] px-3 text-sm text-muted transition hover:border-action/40 hover:text-white sm:flex"
          >
            <span className="flex items-center gap-2">
              <Search size={15} />
              Search
            </span>
            <span className="flex items-center gap-1 rounded border border-line-700 px-1.5 py-0.5 font-mono text-[10px]">
              <Command size={11} /> K
            </span>
          </button>
          <div className="hidden items-center gap-2 rounded-full border border-verify-500/25 bg-verify-500/10 px-3 py-1.5 font-mono text-[11px] text-verify-400 lg:flex">
            <Wifi size={13} />
            {wallet.network || "TESTNET"}
          </div>
          <button className="grid size-9 place-items-center rounded-md border border-line-700 bg-white/[0.03] text-muted hover:text-white">
            <Bell size={16} />
          </button>
          <button
            type="button"
            onClick={() => void wallet.connect()}
            className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-md border border-line-700 bg-white/[0.03] px-3 font-mono text-[11px] text-muted hover:text-white"
          >
            <Wallet size={15} />
            <span className="hidden sm:inline">
              {wallet.connected && wallet.address
                ? `${wallet.address.slice(0, 5)}...${wallet.address.slice(-5)}`
                : wallet.available
                  ? "Connect Freighter"
                  : "Freighter unavailable"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
