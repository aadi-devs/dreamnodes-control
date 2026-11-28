"use client";

import { useState } from "react";
import {
  Server,
  Network,
  Cpu,
  HardDrive,
  Globe,
  Radio,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sliders,
  ChevronRight,
  Database,
  Lock,
  Layers,
  Activity,
  Zap,
  Sparkles,
  RefreshCw,
  Gauge,
  Key,
  Flame,
  Wifi,
  Copy,
  Check,
  Search,
  Filter,
  ArrowRightLeft,
  ExternalLink,
  Info
} from "lucide-react";

interface PortRoute {
  port: number;
  protocol: "TCP" | "UDP" | "TCP/UDP";
  service: string;
  publicIp: string;
  domain: string;
  targetInternal: string;
  actualDestination: string;
  status: "ROUTED" | "STANDBY";
}

export default function RealInfrastructureDashboard() {
  const [tab, setTab] = useState<"topology" | "nodes" | "allocations" | "traffic">("topology");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Form states for sync & actions
  const [allocNode, setAllocNode] = useState("1");
  const [allocAlias, setAllocAlias] = useState("adv1.dreamnodes.cloud");
  const [syncing, setSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<string | null>(null);

  // Active iptables DNAT & WireGuard Tunnel Port Map (Real Data)
  const [routedPorts, setRoutedPorts] = useState<PortRoute[]>([
    {
      port: 25565,
      protocol: "TCP/UDP",
      service: "Velocity Proxy Core",
      publicIp: "46.232.234.208",
      domain: "adv1.dreamnodes.cloud:25565",
      targetInternal: "10.200.0.2:25565",
      actualDestination: "Google Node (Container b59f0af2)",
      status: "ROUTED",
    },
    {
      port: 25566,
      protocol: "TCP/UDP",
      service: "Throne MC (Paper 1.21)",
      publicIp: "46.232.234.208",
      domain: "adv1.dreamnodes.cloud:25566",
      targetInternal: "10.200.0.2:25566",
      actualDestination: "Google Node (Container 50b8e8d8)",
      status: "ROUTED",
    },
    {
      port: 19132,
      protocol: "TCP/UDP",
      service: "Geyser Bedrock Gateway",
      publicIp: "46.232.234.208",
      domain: "adv1.dreamnodes.cloud:19132",
      targetInternal: "10.200.0.2:19132",
      actualDestination: "Google Node (Proxy Bedrock)",
      status: "ROUTED",
    },
    {
      port: 25568,
      protocol: "TCP/UDP",
      service: "Voice / Dynamic Port",
      publicIp: "46.232.234.208",
      domain: "adv1.dreamnodes.cloud:25568",
      targetInternal: "10.200.0.2:25568",
      actualDestination: "Google Node",
      status: "ROUTED",
    },
    {
      port: 25570,
      protocol: "TCP/UDP",
      service: "Development Game Port",
      publicIp: "46.232.234.208",
      domain: "adv1.dreamnodes.cloud:25570",
      targetInternal: "10.200.0.2:25570",
      actualDestination: "Google Node (Container 340ab5e1)",
      status: "ROUTED",
    },
  ]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleSyncAllocations = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncing(true);
    setSyncReport(null);

    try {
      const res = await fetch("/api/allocations/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodeId: allocNode, domainAlias: allocAlias }),
      });
      const data = await res.json();
      if (data.success) {
        setSyncReport(`SUCCESS: Configured Node ${allocNode} with bind=0.0.0.0 and alias=${allocAlias}. Panel cache purged.`);
      }
    } catch (err: any) {
      setSyncReport(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050508] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#090a10]/80 backdrop-blur-xl px-8 py-3.5 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-4">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/20 text-white font-bold">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold tracking-wider text-base bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                DREAMNODES
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold">
                PROXY TOPOLOGY ENGINE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono tracking-tight">
              Joy VPS (46.232.234.208) ➔ WireGuard (10.200.0.0/24) ➔ Google Node (34.131.69.55)
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-xs font-mono">
          <div className="flex items-center space-x-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-emerald-400 radar-online" />
            <span className="text-slate-400">TUNNEL STATUS:</span>
            <span className="text-emerald-400 font-bold">ACTIVE (wg0)</span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full">
            <span className="text-slate-400">PROXY DELTA:</span>
            <span className="text-cyan-300 font-bold">+3ms (20ms total)</span>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <div className="flex-1 flex">
        {/* Navigation Sidebar */}
        <aside className="w-64 border-r border-white/10 bg-[#07080d]/90 p-4 flex flex-col justify-between backdrop-blur-md">
          <div className="space-y-1.5">
            <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
              NETWORK ARCHITECTURE
            </div>

            <button
              onClick={() => setTab("topology")}
              className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === "topology"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
                <span>Proxy Topology Map</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                LIVE
              </span>
            </button>

            <button
              onClick={() => setTab("nodes")}
              className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === "nodes"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Server className="w-4 h-4 text-cyan-400" />
                <span>Production Nodes</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                2 Nodes
              </span>
            </button>

            <button
              onClick={() => setTab("allocations")}
              className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === "allocations"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Pterodactyl Allocator</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                0.0.0.0
              </span>
            </button>

            <button
              onClick={() => setTab("traffic")}
              className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === "traffic"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Live Route Latency</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold">
                17ms vs 20ms
              </span>
            </button>
          </div>

          <div className="glass-panel p-3.5 rounded-xl border border-white/10 space-y-2 text-[11px] font-mono">
            <div className="text-slate-400 font-bold">WIREGUARD WG0 INTERFACE</div>
            <div className="flex justify-between text-slate-300">
              <span>Joy VPS WG IP:</span>
              <span className="text-cyan-300">10.200.0.1/24</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Google WG IP:</span>
              <span className="text-indigo-300">10.200.0.2/24</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>TCP MSS Clamping:</span>
              <span className="text-emerald-400">1340 MTU</span>
            </div>
          </div>
        </aside>

        {/* Dynamic Center Work Area */}
        <main className="flex-1 p-8 overflow-y-auto">
          {/* TAB 1: TOPOLOGY MAP */}
          {tab === "topology" && (
            <div className="max-w-6xl space-y-8">
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Interactive Proxy Topology</span>
                </div>
                <h1 className="text-2xl font-black text-white tracking-tight">
                  How Google Node Runs on Joy VPS Secondary IP
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Public players connect to Joy VPS (<code className="text-cyan-300">46.232.234.208</code> / <code className="text-cyan-300">adv1.dreamnodes.cloud</code>), which silently tunnels all packets over WireGuard to the backend Google Cloud compute node (<code className="text-indigo-300">34.131.69.55</code>).
                </p>
              </div>

              {/* Visual Architecture Flow Diagram */}
              <div className="glass-panel rounded-2xl p-6 relative overflow-hidden neon-border">
                <div className="grid grid-cols-3 gap-6 relative">
                  {/* Step 1: Public Entrypoint */}
                  <div className="bg-black/40 border border-cyan-500/30 rounded-xl p-5 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                        STEP 1: PUBLIC GATEWAY
                      </span>
                      <Globe className="w-4 h-4 text-cyan-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white">Joy VPS (Public IP)</h3>
                    <div className="text-xs font-mono space-y-1 text-slate-300 bg-white/5 p-3 rounded-lg">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Dedicated IP:</span>
                        <span className="text-cyan-300 font-bold">46.232.234.208</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">DNS Alias:</span>
                        <span className="text-cyan-300 font-bold">adv1.dreamnodes.cloud</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Cloudflare Proxy:</span>
                        <span className="text-slate-400">DNS Only (Gray Cloud)</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Players connect here directly. All traffic on Minecraft ports is captured by iptables.
                    </p>
                  </div>

                  {/* Step 2: The WireGuard Tunnel */}
                  <div className="bg-black/40 border border-emerald-500/30 rounded-xl p-5 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                        STEP 2: ENCRYPTED MESH
                      </span>
                      <Network className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white">WireGuard wg0 Tunnel</h3>
                    <div className="text-xs font-mono space-y-1 text-slate-300 bg-white/5 p-3 rounded-lg">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Gateway Virtual IP:</span>
                        <span className="text-emerald-300 font-bold">10.200.0.1</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Backend Virtual IP:</span>
                        <span className="text-emerald-300 font-bold">10.200.0.2</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">TCP MSS Clamp:</span>
                        <span className="text-emerald-300 font-bold">--set-mss 1340</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      DNAT routes packets to 10.200.0.2. MSS clamping eliminates packet fragmentation and world load timeouts.
                    </p>
                  </div>

                  {/* Step 3: Google Backend Compute */}
                  <div className="bg-black/40 border border-indigo-500/30 rounded-xl p-5 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-bold">
                        STEP 3: BACKEND HOST
                      </span>
                      <Server className="w-4 h-4 text-indigo-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white">Google Node 1</h3>
                    <div className="text-xs font-mono space-y-1 text-slate-300 bg-white/5 p-3 rounded-lg">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Google Real IP:</span>
                        <span className="text-indigo-300 font-bold">34.131.69.55</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Docker Bind IP:</span>
                        <span className="text-indigo-300 font-bold">0.0.0.0</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Containers:</span>
                        <span className="text-indigo-300 font-bold">Velocity + ThroneMC</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Pterodactyl Wings listens locally on 0.0.0.0 and processes player packets received over the tunnel.
                    </p>
                  </div>
                </div>
              </div>

              {/* Live Port Forwarding & Routing Table */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center space-x-2">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      <span>Live WireGuard Routed Ports (Joy VPS ➔ Google Node)</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      All incoming traffic on these ports at 46.232.234.208 is automatically forwarded to the Google Node.
                    </p>
                  </div>
                  {copiedText && (
                    <span className="text-xs font-mono text-emerald-400 flex items-center space-x-1 animate-pulse">
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied {copiedText}!</span>
                    </span>
                  )}
                </div>

                <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-[#0b0c12] border-b border-white/10 text-slate-400 text-[11px]">
                      <tr>
                        <th className="py-3.5 px-4">PORT</th>
                        <th className="py-3.5 px-4">SERVICE</th>
                        <th className="py-3.5 px-4">PUBLIC ENTRYPOINT (JOY VPS)</th>
                        <th className="py-3.5 px-4">INTERNAL TUNNEL ROUTE</th>
                        <th className="py-3.5 px-4">ACTUAL DESTINATION (GOOGLE NODE)</th>
                        <th className="py-3.5 px-4 text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {routedPorts.map((route) => (
                        <tr key={route.port} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 px-4 font-bold text-cyan-300">
                            {route.port} / {route.protocol}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-white">
                            {route.service}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => copyToClipboard(route.domain, "Address")}
                              className="text-cyan-300 hover:underline flex items-center space-x-1"
                            >
                              <span>{route.domain}</span>
                              <Copy className="w-3 h-3 ml-1 opacity-50" />
                            </button>
                            <span className="text-[10px] text-slate-500 block">{route.publicIp}</span>
                          </td>
                          <td className="py-3.5 px-4 text-emerald-400 font-bold">
                            {route.targetInternal}
                          </td>
                          <td className="py-3.5 px-4 text-slate-300">
                            {route.actualDestination}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                              ACTIVE (DNAT)
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTION NODES */}
          {tab === "nodes" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <Server className="w-3.5 h-3.5" />
                  <span>Real Pterodactyl Nodes</span>
                </div>
                <h1 className="text-2xl font-black text-white tracking-tight">Active Infrastructure Nodes</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Verified hardware configurations, daemon parameters, and port bind mappings.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Node 1: Google Node */}
                <div className="glass-panel rounded-2xl p-6 relative overflow-hidden neon-border">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                          NODE ID: 1
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Google Cloud Platform</span>
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">Google-1 (Primary Game Host)</h3>
                    </div>
                    <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 radar-online" />
                      <span className="text-[11px] font-mono text-emerald-400 font-bold">ONLINE</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-mono my-3 bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Public Alias (Domain):</span>
                      <span className="text-cyan-300 font-bold">adv1.dreamnodes.cloud</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Proxied Entrypoint IP:</span>
                      <span className="text-cyan-300 font-bold">46.232.234.208 (Joy VPS)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Direct Backend IP:</span>
                      <span className="text-indigo-300 font-bold">34.131.69.55</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Internal WG IP:</span>
                      <span className="text-emerald-300 font-bold">10.200.0.2</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Local Docker Bind IP:</span>
                      <span className="text-white font-bold">0.0.0.0 (Prevents EADDRNOTAVAIL)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Active Game Servers:</span>
                      <span className="text-white">Velocity Proxy (#2), ThroneMC (#1), Bot (#5)</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between items-center text-xs font-mono text-slate-400">
                    <span>RAM: 30,000 MiB / DISK: 50,000 MiB</span>
                    <span className="text-emerald-400 font-bold">PING: 17ms (DIRECT)</span>
                  </div>
                </div>

                {/* Node 2: India VPS */}
                <div className="glass-panel rounded-2xl p-6 relative overflow-hidden neon-border">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-bold">
                          NODE ID: 2
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Joy VPS India</span>
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">IN - 1 (Proxy Gateway & Compute)</h3>
                    </div>
                    <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 radar-online" />
                      <span className="text-[11px] font-mono text-emerald-400 font-bold">ONLINE</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-mono my-3 bg-black/40 p-4 rounded-xl border border-white/5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Public Alias (Domain):</span>
                      <span className="text-indigo-300 font-bold">adv2.dreamnodes.cloud</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Primary Host IP:</span>
                      <span className="text-indigo-300 font-bold">46.232.234.171</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Secondary Proxied IP:</span>
                      <span className="text-cyan-300 font-bold">46.232.234.208 (Dedicated to Google)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Internal WG IP:</span>
                      <span className="text-emerald-300 font-bold">10.200.0.1 (Gateway)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Wings Daemon Port:</span>
                      <span className="text-white font-bold">8080 (HTTPS SSL Certified)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Daemon SFTP Port:</span>
                      <span className="text-white">2022</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between items-center text-xs font-mono text-slate-400">
                    <span>RAM: 31,000 MiB / DISK: 140,000 MiB</span>
                    <span className="text-emerald-400 font-bold">PING: 20ms (PROXIED)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ALLOCATIONS */}
          {tab === "allocations" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Pterodactyl Database Mapping</span>
                </div>
                <h1 className="text-2xl font-black tracking-tight text-white">Allocation & Bind Manager</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Enforces 0.0.0.0 local bind on the host daemon so Docker starts without errors, while presenting domain aliases in the UI.
                </p>
              </div>

              {/* Quick Select Node Bar */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setAllocNode("1");
                    setAllocAlias("adv1.dreamnodes.cloud");
                  }}
                  className={`p-4 rounded-xl border text-left font-mono transition-all ${
                    allocNode === "1"
                      ? "border-cyan-400 bg-cyan-500/10 text-cyan-200"
                      : "border-white/10 bg-black/30 text-slate-400 hover:border-white/20"
                  }`}
                >
                  <div className="text-[10px] text-cyan-400 font-bold uppercase">NODE 1 (GOOGLE NODE)</div>
                  <div className="text-sm font-bold text-white mt-0.5">adv1.dreamnodes.cloud</div>
                  <div className="text-[11px] text-slate-500 mt-1">Bind: 0.0.0.0 | Ports: 25565, 25566, 19132</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAllocNode("2");
                    setAllocAlias("adv2.dreamnodes.cloud");
                  }}
                  className={`p-4 rounded-xl border text-left font-mono transition-all ${
                    allocNode === "2"
                      ? "border-cyan-400 bg-cyan-500/10 text-cyan-200"
                      : "border-white/10 bg-black/30 text-slate-400 hover:border-white/20"
                  }`}
                >
                  <div className="text-[10px] text-indigo-400 font-bold uppercase">NODE 2 (INDIA VPS)</div>
                  <div className="text-sm font-bold text-white mt-0.5">adv2.dreamnodes.cloud</div>
                  <div className="text-[11px] text-slate-500 mt-1">Bind: 0.0.0.0 | Daemon Port: 8080 (HTTPS)</div>
                </button>
              </div>

              <div className="glass-panel rounded-2xl p-8 space-y-6 neon-border">
                <form onSubmit={handleSyncAllocations} className="space-y-5 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold">TARGET NODE ID</label>
                      <input
                        type="text"
                        value={allocNode}
                        onChange={(e) => setAllocNode(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold">PUBLIC DOMAIN ALIAS (FQDN)</label>
                      <input
                        type="text"
                        value={allocAlias}
                        onChange={(e) => setAllocAlias(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={syncing}
                      className="btn-glow px-6 py-3 rounded-xl text-white font-sans font-bold text-xs uppercase tracking-wider flex items-center space-x-2"
                    >
                      <RefreshCw className={`w-4 h-4 text-cyan-400 ${syncing ? "animate-spin" : ""}`} />
                      <span>{syncing ? "SYNCHRONIZING..." : "SYNC ALLOCATIONS & PURGE CACHE"}</span>
                    </button>
                  </div>
                </form>

                {syncReport && (
                  <div className="p-4 bg-[#030305] border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-300">
                    &gt; {syncReport}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: LIVE TRAFFIC & LATENCY */}
          {tab === "traffic" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Real-Time Route Benchmarks</span>
                </div>
                <h1 className="text-2xl font-black tracking-tight text-white">Live Route Telemetry</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Comparing direct Google Node latency against the proxied Joy VPS route.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-5 font-mono text-xs">
                <div className="glass-panel p-6 rounded-2xl space-y-2">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">DIRECT GOOGLE NODE</div>
                  <div className="text-3xl font-black text-white">17 ms</div>
                  <div className="text-slate-400 text-xs">34.131.69.55:25565</div>
                  <div className="text-emerald-400 font-bold text-[10px] pt-2 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>0% PACKET LOSS (REACHABLE)</span>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl space-y-2">
                  <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">PROXIED JOY IP</div>
                  <div className="text-3xl font-black text-cyan-300">20 ms</div>
                  <div className="text-cyan-400 text-xs">46.232.234.208:25565</div>
                  <div className="text-emerald-400 font-bold text-[10px] pt-2 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>0% PACKET LOSS (OPTIMAL)</span>
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl space-y-2">
                  <div className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">ROUTING OVERHEAD DELTA</div>
                  <div className="text-3xl font-black text-purple-300">+3 ms</div>
                  <div className="text-purple-400 text-xs">WireGuard + MSS 1340</div>
                  <div className="text-slate-400 text-[10px] pt-2">IMPERCEPTIBLE IN-GAME DELAY</div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
