import { Cpu, Moon, Network, Server, Shield, Wallet } from "lucide-react";
import { SurfaceCard } from "@/components/cards/SurfaceCard";

const settingsSections = [
  { title: "Wallet", icon: Wallet, rows: [["Connector", "Freighter Wallet"], ["Status", "Not connected"], ["Identity", "No authentication layer"]] },
  { title: "Connected Network", icon: Network, rows: [["Network", "Stellar Testnet"], ["Explorer", "stellar.expert/testnet"], ["Status", "Online"]] },
  { title: "Theme", icon: Moon, rows: [["Mode", "Dark engineering"], ["Background", "#000212"], ["Card radius", "8px"]] },
  { title: "Environment", icon: Server, rows: [["Backend URL", "VITE_BACKEND_URL"], ["Commit Contract", "VITE_SOROBAN_COMMIT_CONTRACT_ID"], ["Verify Contract", "VITE_SOROBAN_VERIFY_CONTRACT_ID"]] },
  { title: "RISC Zero Version", icon: Cpu, rows: [["zkVM", "RISC Zero"], ["Receipt mode", "Dev or real proof"], ["Proof source", "Backend-owned"]] },
  { title: "System Information", icon: Shield, rows: [["App", "React + Vite"], ["State", "Backend pipeline"], ["Blockchain actions", "Soroban contracts"]] }
];

export function SettingsPage() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {settingsSections.map((section) => {
        const Icon = section.icon;
        return (
          <SurfaceCard key={section.title}>
            <div className="flex items-start gap-4">
              <span className="grid size-10 place-items-center rounded-md border border-line-700 bg-black/35 text-white">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-white">{section.title}</h2>
                <div className="mt-5 space-y-3">
                  {section.rows.map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-4 border-b border-line-700 pb-3 last:border-0 last:pb-0">
                      <p className="text-sm text-muted">{label}</p>
                      <p className="truncate font-mono text-xs text-white">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SurfaceCard>
        );
      })}
    </div>
  );
}
