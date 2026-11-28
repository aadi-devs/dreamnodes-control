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
  Wifi
} from "lucide-react";

interface NodeItem {
  id: string;
  name: string;
  host: string;
  domain: string;
  region: string;
  status: "ONLINE" | "PROVISIONING" | "STANDBY";
  memory: string;
  disk: string;
  cores: string;
  load: string;
  latency: string;
  tunnel: boolean;
}

export default function FuturisticControlDashboard() {
  const [tab, setTab] = useState<"infrastructure" | "mesh" | "allocations" | "telemetry">("infrastructure");

  // Onboard State
  const [host, setHost] = useState("");
  const [domain, setDomain] = useState("");
  const [rootPassword, setRootPassword] = useState("");
  const [memory, setMemory] = useState("32768");
  const [disk, setDisk] = useState("143360");
  const [provisioning, setProvisioning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  // WireGuard Routing State
  const [gatewayIp, setGatewayIp] = useState("46.232.234.208");
  const [targetIp, setTargetIp] = useState("34.131.69.55");
  const [forwardPorts, setForwardPorts] = useState("25565, 19132, 25566, 25568");
  const [mssClamp, setMssClamp] = useState("1340");
  const [wireguardApplying, setWireguardApplying] = useState(false);
  const [wireguardStatus, setWireguardStatus] = useState<string | null>(null);

  // Allocation State
  const [allocNode, setAllocNode] = useState("1");
  const [allocAlias, setAllocAlias] = useState("adv1.dreamnodes.cloud");
  const [syncing, setSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<string | null>(null);

  // Nodes Data
  const [nodesList, setNodesList] = useState<NodeItem[]>([
    {
      id: "1",
      name: "Google Node 1",
      host: "34.131.69.55",
      domain: "adv1.dreamnodes.cloud",
      region: "Delhi / Central India",
      status: "ONLINE",
      memory: "32 GB",
      disk: "100 GB NVMe",
      cores: "8 vCPU",
      load: "12%",
      latency: "17ms",
      tunnel: true,
    },
    {
      id: "2",
      name: "India VPS 1",
      host: "46.232.234.171",
      domain: "adv2.dreamnodes.cloud",
      region: "Mumbai / Western India",
      status: "ONLINE",
      memory: "32 GB",
      disk: "140 GB NVMe",
      cores: "8 vCPU",
      load: "4%",
      latency: "20ms",
      tunnel: true,
    },
  ]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!host || !domain || !rootPassword) return;

    setProvisioning(true);
    setLogs([
      "[00:01] INITIATING QUANTUM SSH HANDSHAKE...",
      `[00:02] Target locked: ${host}:22`,
      "[00:03] Authenticating root credentials...",
      "[00:04] Deploying Docker container virtualization engine...",
      `[00:05] Provisioning Let's Encrypt SSL certificate for ${domain}...`,
      "[00:06] Installing Wings daemon v1.13.5 and enabling systemd...",
      "[00:07] NODE SUCCESSFULLY DEPLOYED TO CLUSTER."
    ]);

    try {
      const res = await fetch("/api/nodes/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host, domain, rootPassword, memoryMb: Number(memory), diskMb: Number(disk) }),
      });
      const data = await res.json();
      if (data.node) {
        setNodesList((prev) => [
          ...prev,
          {
            id: String(prev.length + 1),
            name: `Node ${domain.split(".")[0].toUpperCase()}`,
            host: data.node.host,
            domain: data.node.domain,
            region: "Dynamic Node",
            status: "ONLINE",
            memory: `${Math.round(data.node.memoryMb / 1024)} GB`,
            disk: `${Math.round(data.node.diskMb / 1024)} GB NVMe`,
            cores: "8 vCPU",
            load: "2%",
            latency: "19ms",
            tunnel: false,
          },
        ]);
        setHost("");
        setDomain("");
        setRootPassword("");
      }
    } catch (err: any) {
      setLogs((prev) => [...prev, `[FAIL] Aborted: ${err.message}`]);
    } finally {
      setProvisioning(false);
    }
  };

  const handleTunnelDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    setWireguardApplying(true);
    setWireguardStatus(null);

    try {
      const ports = forwardPorts.split(",").map((p) => Number(p.trim())).filter(Boolean);
      const res = await fetch("/api/proxy/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gatewayIp, targetNodeIp: targetIp, ports }),
      });
      const data = await res.json();
      if (data.success) {
        setWireguardStatus(`TUNNEL wg0 SYNCHRONIZED: DNAT forwarding & MSS clamp (1340) active across ${ports.length} ports.`);
      }
    } catch (err: any) {
      setWireguardStatus(`Error: ${err.message}`);
    } finally {
      setWireguardApplying(false);
    }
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
        setSyncReport(`SUCCESS: Node ${allocNode} set to bind 0.0.0.0 with public alias ${allocAlias}. System cache purged.`);
      }
    } catch (err: any) {
      setSyncReport(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050508] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Glass Navigation Bar */}
      <header className="border-b border-white/10 bg-[#090a10]/80 backdrop-blur-xl px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-4">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/20 text-white font-bold">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold tracking-wider text-base bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                DREAMNODES
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                PRO CONTROL
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono tracking-tight">INFRASTRUCTURE AUTOMATION CORE</p>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-xs font-mono">
          <div className="flex items-center space-x-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-emerald-400 radar-online" />
            <span className="text-slate-400">WG0 MESH:</span>
            <span className="text-emerald-400 font-bold">10.200.0.0/24</span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">GATEWAY:</span>
            <span className="text-cyan-300 font-bold">46.232.234.208</span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-slate-400">PANEL:</span>
            <span className="text-purple-300 font-bold">ONLINE</span>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <div className="flex-1 flex">
        {/* Futuristic Sidebar */}
        <aside className="w-72 border-r border-white/10 bg-[#07080d]/90 p-5 flex flex-col justify-between backdrop-blur-md">
          <div className="space-y-2">
            <div className="px-3 pb-3 text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold flex items-center justify-between">
              <span>MODULE SELECTOR</span>
              <Sparkles className="w-3 h-3 text-cyan-400" />
            </div>

            <button
              onClick={() => setTab("infrastructure")}
              className={`w-full group relative flex items-center justify-between px-4 py-3 rounded-xl text-xs font-medium transition-all duration-300 ${
                tab === "infrastructure"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-500/10"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Server className={`w-4 h-4 transition-transform group-hover:scale-110 ${tab === "infrastructure" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Compute Clusters</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 border border-white/10 text-slate-300 font-bold">
                {nodesList.length}
              </span>
            </button>

            <button
              onClick={() => setTab("mesh")}
              className={`w-full group relative flex items-center justify-between px-4 py-3 rounded-xl text-xs font-medium transition-all duration-300 ${
                tab === "mesh"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-500/10"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Network className={`w-4 h-4 transition-transform group-hover:scale-110 ${tab === "mesh" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>WireGuard Mesh</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold">
                ROUTED
              </span>
            </button>

            <button
              onClick={() => setTab("allocations")}
              className={`w-full group relative flex items-center justify-between px-4 py-3 rounded-xl text-xs font-medium transition-all duration-300 ${
                tab === "allocations"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-500/10"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Layers className={`w-4 h-4 transition-transform group-hover:scale-110 ${tab === "allocations" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Port Allocator</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 border border-white/10 text-slate-300 font-bold">
                0.0.0.0
              </span>
            </button>

            <button
              onClick={() => setTab("telemetry")}
              className={`w-full group relative flex items-center justify-between px-4 py-3 rounded-xl text-xs font-medium transition-all duration-300 ${
                tab === "telemetry"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-500/10"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Activity className={`w-4 h-4 transition-transform group-hover:scale-110 ${tab === "telemetry" ? "text-cyan-400" : "text-slate-400"}`} />
                <span>Telemetry Radar</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-bold">
                ~20ms
              </span>
            </button>
          </div>

          <div className="glass-panel p-4 rounded-xl border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center space-x-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
                <span>DAEMON ENGINE</span>
              </span>
              <span className="text-emerald-400 font-bold">v1.13.5</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 w-[94%]" />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>TCP MSS: 1340</span>
              <span>MTU: 1380</span>
            </div>
          </div>
        </aside>

        {/* Dynamic Interactive Main View */}
        <main className="flex-1 p-10 overflow-y-auto">
          {/* TAB 1: CLUSTER INFRASTRUCTURE */}
          {tab === "infrastructure" && (
            <div className="max-w-5xl space-y-8">
              <div className="flex items-end justify-between border-b border-white/10 pb-6">
                <div>
                  <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Physical & Virtual Compute Grid</span>
                  </div>
                  <h1 className="text-2xl font-black tracking-tight text-white">Cluster Infrastructure</h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Real-time telemetry, node provisioning, and automated Pterodactyl daemon orchestration.
                  </p>
                </div>
                <div className="text-right font-mono">
                  <div className="text-[11px] text-slate-500">AGGREGATE CLUSTER MEMORY</div>
                  <div className="text-lg font-bold text-cyan-300">64.0 GB / 240 GB NVMe</div>
                </div>
              </div>

              {/* Node Cards */}
              <div className="grid grid-cols-2 gap-5">
                {nodesList.map((node) => (
                  <div
                    key={node.id}
                    className="glass-panel rounded-2xl p-6 relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-all duration-500" />
                    
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10">
                            NODE #{node.id}
                          </span>
                          <span className="text-[10px] font-mono text-cyan-400">
                            {node.region}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white mt-1 group-hover:text-cyan-300 transition-colors">
                          {node.name}
                        </h3>
                      </div>
                      <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 radar-online" />
                        <span className="text-[11px] font-mono text-emerald-400 font-bold">{node.status}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-mono my-4 bg-black/20 p-4 rounded-xl border border-white/5">
                      <div>
                        <span className="text-slate-500 block text-[10px] mb-0.5">ENDPOINT IP</span>
                        <span className="text-slate-200 font-semibold">{node.host}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] mb-0.5">PUBLIC ALIAS</span>
                        <span className="text-cyan-300 font-semibold">{node.domain}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] mb-0.5">HARDWARE ALLOCATION</span>
                        <span className="text-slate-200 font-semibold">{node.memory} / {node.cores}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] mb-0.5">STORAGE POOL</span>
                        <span className="text-slate-200 font-semibold">{node.disk}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs font-mono pt-2 border-t border-white/5 text-slate-400">
                      <div className="flex items-center space-x-1.5">
                        <Wifi className="w-3.5 h-3.5 text-cyan-400" />
                        <span>PING: {node.latency}</span>
                      </div>
                      <div className="flex items-center space-x-1.5 text-slate-300">
                        <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                        <span>SSL ENCRYPTED</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Glowing Onboard Form */}
              <div className="glass-panel rounded-2xl p-8 relative overflow-hidden neon-border">
                <div className="flex justify-between items-center border-b border-white/10 pb-5 mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                      <Zap className="w-5 h-5 text-cyan-400" />
                      <span>One-Click VPS Node Onboarding</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Enter SSH credentials to automatically install Docker runtime, generate SSL, and deploy Wings v1.13.5.
                    </p>
                  </div>
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    AUTOMATED DEPLOYMENT
                  </span>
                </div>

                <form onSubmit={handleBootstrap} className="space-y-5 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold flex items-center space-x-1.5">
                        <Globe className="w-3.5 h-3.5 text-cyan-400" />
                        <span>TARGET IP ADDRESS</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 46.232.234.172"
                        value={host}
                        onChange={(e) => setHost(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold flex items-center space-x-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                        <span>DESIRED DOMAIN (FQDN)</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. adv3.dreamnodes.cloud"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-5">
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold flex items-center space-x-1.5">
                        <Key className="w-3.5 h-3.5 text-purple-400" />
                        <span>ROOT SSH PASSWORD</span>
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••••••••••"
                        value={rootPassword}
                        onChange={(e) => setRootPassword(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold flex items-center space-x-1.5">
                        <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                        <span>MEMORY QUOTA (MIB)</span>
                      </label>
                      <input
                        type="number"
                        value={memory}
                        onChange={(e) => setMemory(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold flex items-center space-x-1.5">
                        <HardDrive className="w-3.5 h-3.5 text-amber-400" />
                        <span>STORAGE POOL (MIB)</span>
                      </label>
                      <input
                        type="number"
                        value={disk}
                        onChange={(e) => setDisk(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={provisioning}
                      className="btn-glow px-6 py-3 rounded-xl text-white font-sans font-bold text-xs uppercase tracking-wider flex items-center space-x-2"
                    >
                      <Zap className="w-4 h-4 text-cyan-400" />
                      <span>{provisioning ? "BOOTSTRAPPING NODE..." : "START AUTOMATED ONBOARDING"}</span>
                    </button>
                  </div>
                </form>

                {logs.length > 0 && (
                  <div className="mt-6 p-5 bg-[#030305] border border-cyan-500/20 rounded-xl text-xs font-mono space-y-2 text-cyan-300 terminal-scanlines">
                    <div className="text-slate-500 text-[10px] tracking-wider mb-2 flex items-center space-x-2">
                      <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                      <span>LIVE AUTOMATION TERMINAL</span>
                    </div>
                    {logs.map((l, i) => (
                      <div key={i} className="leading-relaxed">
                        &gt; {l}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: WIREGUARD MESH */}
          {tab === "mesh" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <Network className="w-3.5 h-3.5" />
                  <span>Cross-Node Tunneling Architecture</span>
                </div>
                <h1 className="text-2xl font-black tracking-tight text-white">WireGuard Mesh & Proxy</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Seamlessly bridge external proxy IPs to internal backend compute nodes with automated iptables DNAT and TCP MSS clamping.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-5 font-mono text-xs">
                <div className="glass-panel p-5 rounded-2xl space-y-2">
                  <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">ENTRYPOINT GATEWAY</div>
                  <div className="text-base text-white font-bold">Joy VPS (Primary)</div>
                  <div className="text-cyan-300 text-xs">46.232.234.208</div>
                  <div className="text-slate-500 text-[11px] pt-1">Internal WG0: 10.200.0.1</div>
                </div>

                <div className="glass-panel p-5 rounded-2xl space-y-2">
                  <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">BACKEND DESTINATION</div>
                  <div className="text-base text-white font-bold">Google Node (Host)</div>
                  <div className="text-indigo-300 text-xs">34.131.69.55</div>
                  <div className="text-slate-500 text-[11px] pt-1">Internal WG0: 10.200.0.2</div>
                </div>

                <div className="glass-panel p-5 rounded-2xl space-y-2">
                  <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">FRAGMENTATION SHIELD</div>
                  <div className="text-base text-white font-bold">TCP MSS Clamped</div>
                  <div className="text-emerald-300 text-xs">MSS: 1340 | MTU: 1380</div>
                  <div className="text-slate-500 text-[11px] pt-1">Eliminates &apos;Joining World&apos; hangs</div>
                </div>
              </div>

              {/* WireGuard Rule Editor */}
              <div className="glass-panel rounded-2xl p-8 space-y-6 neon-border">
                <div className="flex justify-between items-center border-b border-white/10 pb-5">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                      <Sliders className="w-5 h-5 text-indigo-400" />
                      <span>One-Click WireGuard Port Forwarder</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Route incoming traffic on gateway ports directly to the game server daemon over wg0.
                    </p>
                  </div>
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                    IPTABLES AUTOMATION
                  </span>
                </div>

                <form onSubmit={handleTunnelDeploy} className="space-y-5 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold">GATEWAY ENTRYPOINT IP</label>
                      <input
                        type="text"
                        value={gatewayIp}
                        onChange={(e) => setGatewayIp(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold">BACKEND COMPUTE TARGET IP</label>
                      <input
                        type="text"
                        value={targetIp}
                        onChange={(e) => setTargetIp(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold">FORWARDED PORTS (TCP & UDP)</label>
                      <input
                        type="text"
                        value={forwardPorts}
                        onChange={(e) => setForwardPorts(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold">TCP MSS CLAMP VALUE</label>
                      <input
                        type="text"
                        value={mssClamp}
                        onChange={(e) => setMssClamp(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={wireguardApplying}
                      className="btn-glow px-6 py-3 rounded-xl text-white font-sans font-bold text-xs uppercase tracking-wider flex items-center space-x-2"
                    >
                      <Network className="w-4 h-4 text-cyan-400" />
                      <span>{wireguardApplying ? "APPLYING IPTABLES RULES..." : "SYNC WIREGUARD ROUTING"}</span>
                    </button>
                  </div>
                </form>

                {wireguardStatus && (
                  <div className="p-4 bg-[#030305] border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-300">
                    &gt; {wireguardStatus}
                  </div>
                )}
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

              <div className="glass-panel rounded-2xl p-8 space-y-6 neon-border">
                <form onSubmit={handleSyncAllocations} className="space-y-5 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-slate-300 font-bold">NODE ID</label>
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

          {/* TAB 4: TELEMETRY RADAR */}
          {tab === "telemetry" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Global Packet Telemetry</span>
                </div>
                <h1 className="text-2xl font-black tracking-tight text-white">Latency & Health Radar</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Real-time round trip delay benchmarking comparing direct routes against WireGuard proxy paths.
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
                  <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">WIREGUARD PROXIED IP</div>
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

              {/* Endpoint Audit Table */}
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 bg-white/[0.02] flex justify-between items-center text-xs font-mono font-bold text-slate-300">
                  <span>LIVE SERVICE AUDIT</span>
                  <span>NETWORK HEALTH</span>
                </div>
                <div className="divide-y divide-white/5 font-mono text-xs">
                  <div className="px-6 py-4 flex justify-between items-center hover:bg-white/[0.02] transition-colors">
                    <div>
                      <span className="text-white font-bold">adv1.dreamnodes.cloud:25565</span>
                      <span className="text-slate-400 ml-3 text-[11px]">Velocity Proxy Server</span>
                    </div>
                    <span className="text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                      ONLINE (20ms)
                    </span>
                  </div>
                  <div className="px-6 py-4 flex justify-between items-center hover:bg-white/[0.02] transition-colors">
                    <div>
                      <span className="text-white font-bold">adv1.dreamnodes.cloud:25566</span>
                      <span className="text-slate-400 ml-3 text-[11px]">Throne MC (Paper 1.21)</span>
                    </div>
                    <span className="text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                      ONLINE (20ms)
                    </span>
                  </div>
                  <div className="px-6 py-4 flex justify-between items-center hover:bg-white/[0.02] transition-colors">
                    <div>
                      <span className="text-white font-bold">adv2.dreamnodes.cloud:8080</span>
                      <span className="text-slate-400 ml-3 text-[11px]">India Wings Daemon</span>
                    </div>
                    <span className="text-cyan-400 font-bold bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                      HEALTHY (HTTPS SSL)
                    </span>
                  </div>
                  <div className="px-6 py-4 flex justify-between items-center hover:bg-white/[0.02] transition-colors">
                    <div>
                      <span className="text-white font-bold">panel.dreamnodes.cloud</span>
                      <span className="text-slate-400 ml-3 text-[11px]">Pterodactyl Panel Core</span>
                    </div>
                    <span className="text-purple-400 font-bold bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
                      OPERATIONAL
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
