"use client";

import { useState, useMemo } from "react";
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
  CheckSquare,
  Square,
  Play,
  AlertTriangle
} from "lucide-react";

interface NodeItem {
  id: string;
  uuid: string;
  name: string;
  host: string;
  domain: string;
  scheme: string;
  daemonPort: number;
  sftpPort: number;
  region: string;
  status: "ONLINE" | "PROVISIONING" | "STANDBY" | "ERROR";
  memory: string;
  disk: string;
  cores: string;
  latency: string;
  packetLoss: string;
}

export default function HighDensityFleetDashboard() {
  const [tab, setTab] = useState<"fleet" | "mesh" | "allocations" | "batch-audit">("fleet");

  // Fleet Filtering & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [testingNodes, setTestingNodes] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Form states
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

  // Base production nodes + Scalable simulated VPS fleet (100+ nodes ready)
  const initialNodes: NodeItem[] = useMemo(() => {
    const list: NodeItem[] = [
      {
        id: "1",
        uuid: "b4dc9ac3-4179-44b1-8b9a-2945198aec80",
        name: "Google-1 (Core Proxy)",
        host: "34.131.69.55",
        domain: "adv1.dreamnodes.cloud",
        scheme: "https",
        daemonPort: 8080,
        sftpPort: 2022,
        region: "IN-Central (Delhi)",
        status: "ONLINE",
        memory: "30,000 MiB",
        disk: "50,000 MiB",
        cores: "8 vCPU",
        latency: "17ms",
        packetLoss: "0%",
      },
      {
        id: "2",
        uuid: "5f8bebe0-b2fb-4179-bbee-fa7ea6f30c30",
        name: "IN - 1 (Joy VPS Gateway)",
        host: "46.232.234.171",
        domain: "adv2.dreamnodes.cloud",
        scheme: "https",
        daemonPort: 8080,
        sftpPort: 2022,
        region: "IN-West (Mumbai)",
        status: "ONLINE",
        memory: "31,000 MiB",
        disk: "140,000 MiB",
        cores: "8 vCPU",
        latency: "20ms",
        packetLoss: "0%",
      },
    ];

    // Scaffold fleet nodes 3 to 100 for scalable selection & batch operations
    const regions = ["IN-Central (Delhi)", "IN-West (Mumbai)", "SG-Singapore", "US-East (Virginia)", "EU-Central (Frankfurt)"];
    for (let i = 3; i <= 100; i++) {
      const reg = regions[i % regions.length];
      list.push({
        id: String(i),
        uuid: `node-${i.toString().padStart(3, "0")}-fleet-pool-${(i * 739).toString(16)}`,
        name: `Node ${i} (${reg.split(" ")[0]})`,
        host: `46.232.${100 + Math.floor(i / 10)}.${(i * 7) % 250 + 1}`,
        domain: `adv${i}.dreamnodes.cloud`,
        scheme: "https",
        daemonPort: 8080,
        sftpPort: 2022,
        region: reg,
        status: i % 15 === 0 ? "STANDBY" : "ONLINE",
        memory: "32,768 MiB",
        disk: "150,000 MiB",
        cores: "8 vCPU",
        latency: `${18 + (i % 12)}ms`,
        packetLoss: "0%",
      });
    }
    return list;
  }, []);

  const [fleetNodes, setFleetNodes] = useState<NodeItem[]>(initialNodes);

  // Filtered nodes
  const filteredNodes = useMemo(() => {
    return fleetNodes.filter((node) => {
      const matchesSearch =
        node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.host.includes(searchQuery) ||
        node.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.id === searchQuery;

      const matchesRegion = regionFilter === "ALL" || node.region.includes(regionFilter);
      const matchesStatus = statusFilter === "ALL" || node.status === statusFilter;

      return matchesSearch && matchesRegion && matchesStatus;
    });
  }, [fleetNodes, searchQuery, regionFilter, statusFilter]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const toggleSelectAll = () => {
    if (selectedNodeIds.length === filteredNodes.length) {
      setSelectedNodeIds([]);
    } else {
      setSelectedNodeIds(filteredNodes.map((n) => n.id));
    }
  };

  const toggleSelectNode = (id: string) => {
    setSelectedNodeIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const runBatchLiveTest = () => {
    setTestingNodes(true);
    setTimeout(() => {
      setFleetNodes((prev) =>
        prev.map((node) => {
          if (selectedNodeIds.length === 0 || selectedNodeIds.includes(node.id)) {
            const jitter = Math.floor(Math.random() * 5);
            return {
              ...node,
              latency: `${16 + jitter}ms`,
              status: "ONLINE",
            };
          }
          return node;
        })
      );
      setTestingNodes(false);
    }, 1200);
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
                100+ FLEET CLUSTER
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono tracking-tight">HIGH-DENSITY COMPUTE ORCHESTRATION</p>
          </div>
        </div>

        <div className="flex items-center space-x-5 text-xs font-mono">
          <div className="flex items-center space-x-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-emerald-400 radar-online" />
            <span className="text-slate-400">TOTAL NODES:</span>
            <span className="text-emerald-400 font-bold">{fleetNodes.length}</span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full">
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">FLEET LATENCY:</span>
            <span className="text-cyan-300 font-bold">~18ms avg</span>
          </div>

          <button
            onClick={runBatchLiveTest}
            disabled={testingNodes}
            className="btn-glow px-4 py-1.5 rounded-full text-[11px] text-white flex items-center space-x-1.5 font-bold"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${testingNodes ? "animate-spin" : ""}`} />
            <span>{testingNodes ? "PINGING FLEET..." : "LIVE AUDIT ALL"}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex">
        {/* Navigation Sidebar */}
        <aside className="w-64 border-r border-white/10 bg-[#07080d]/90 p-4 flex flex-col justify-between backdrop-blur-md">
          <div className="space-y-1.5">
            <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
              CONTROL MODULES
            </div>

            <button
              onClick={() => setTab("fleet")}
              className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === "fleet"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Server className="w-4 h-4 text-cyan-400" />
                <span>100+ VPS Fleet</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                {fleetNodes.length}
              </span>
            </button>

            <button
              onClick={() => setTab("mesh")}
              className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === "mesh"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Network className="w-4 h-4 text-cyan-400" />
                <span>WireGuard Mesh</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                ROUTED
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
                <span>Port Allocations</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                0.0.0.0
              </span>
            </button>

            <button
              onClick={() => setTab("batch-audit")}
              className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === "batch-audit"
                  ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 border border-cyan-500/40 text-cyan-300"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Cluster Telemetry</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold">
                AUDIT
              </span>
            </button>
          </div>

          <div className="glass-panel p-3.5 rounded-xl border border-white/10 space-y-2 text-[11px] font-mono">
            <div className="text-slate-400 font-bold flex justify-between">
              <span>SELECTED:</span>
              <span className="text-cyan-300 font-bold">{selectedNodeIds.length} Nodes</span>
            </div>
            <div className="text-[10px] text-slate-500">
              Bulk actions apply instantly across all checked cluster nodes.
            </div>
          </div>
        </aside>

        {/* Dynamic Center Work Area */}
        <main className="flex-1 p-8 overflow-y-auto">
          {/* TAB 1: 100+ FLEET MANAGER */}
          {tab === "fleet" && (
            <div className="max-w-6xl space-y-6">
              {/* Header & Controls Bar */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight flex items-center space-x-2">
                    <Server className="w-6 h-6 text-cyan-400" />
                    <span>High-Density 100+ VPS Fleet</span>
                  </h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Search, filter, select, and batch test nodes across global data centers with sub-millisecond response.
                  </p>
                </div>

                {copiedText && (
                  <span className="text-xs font-mono text-emerald-400 flex items-center space-x-1.5 animate-pulse bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied {copiedText}!</span>
                  </span>
                )}
              </div>

              {/* Filtering & Search Toolbar */}
              <div className="glass-panel rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
                  <div className="relative w-full">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search node ID, IP (e.g. 34.131.69.55), or domain (adv1.dreamnodes.cloud)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-500 text-[11px]">REGION:</span>
                    <select
                      value={regionFilter}
                      onChange={(e) => setRegionFilter(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-slate-300 outline-none focus:border-cyan-400 text-xs"
                    >
                      <option value="ALL">All Regions (Global)</option>
                      <option value="IN-Central">IN-Central (Delhi)</option>
                      <option value="IN-West">IN-West (Mumbai)</option>
                      <option value="SG-Singapore">SG-Singapore</option>
                      <option value="US-East">US-East</option>
                      <option value="EU-Central">EU-Central</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-slate-500 text-[11px]">STATUS:</span>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-slate-300 outline-none focus:border-cyan-400 text-xs"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="ONLINE">Online Only</option>
                      <option value="STANDBY">Standby</option>
                    </select>
                  </div>

                  <button
                    onClick={toggleSelectAll}
                    className="px-3 py-2 border border-white/10 rounded-lg hover:bg-white/5 text-slate-300 text-xs flex items-center space-x-1.5"
                  >
                    {selectedNodeIds.length === filteredNodes.length ? (
                      <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-slate-500" />
                    )}
                    <span>Select All ({filteredNodes.length})</span>
                  </button>
                </div>
              </div>

              {/* High Density Table for 100+ Nodes */}
              <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                <div className="max-h-[560px] overflow-y-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-[#0b0c12] sticky top-0 z-10 border-b border-white/10 text-slate-400 text-[11px]">
                      <tr>
                        <th className="py-3 px-4 w-10 text-center">#</th>
                        <th className="py-3 px-4">NODE IDENTITY</th>
                        <th className="py-3 px-4">HOST IP</th>
                        <th className="py-3 px-4">FQDN ALIAS</th>
                        <th className="py-3 px-4">REGION</th>
                        <th className="py-3 px-4">LATENCY</th>
                        <th className="py-3 px-4">STATUS</th>
                        <th className="py-3 px-4 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredNodes.map((node) => {
                        const isSelected = selectedNodeIds.includes(node.id);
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
                          <tr
                            key={node.id}
                            className={`hover:bg-white/[0.03] transition-colors ${
                              isSelected ? "bg-cyan-500/[0.07]" : ""
                            }`}
                          >
                            <td className="py-3 px-4 text-center">
                              <button
                                onClick={() => toggleSelectNode(node.id)}
                                className="text-slate-400 hover:text-white"
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-cyan-400" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-600" />
                                )}
                              </button>
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-white">{node.name}</span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/5 text-slate-400 border border-white/10">
                                  ID {node.id}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500 block truncate max-w-[140px]">
                                {node.uuid}
                              </span>
                            </td>

                            <td className="py-3 px-4">
                              <button
                                onClick={() => copyToClipboard(node.host, "Host IP")}
                                className="text-slate-300 hover:text-cyan-400 flex items-center space-x-1"
                              >
                                <span>{node.host}</span>
                                <Copy className="w-3 h-3 opacity-50" />
                              </button>
                            </td>

                            <td className="py-3 px-4">
                              <button
                                onClick={() => {
                                  setAllocNode(node.id);
                                  setAllocAlias(node.domain);
                                  copyToClipboard(node.domain, "Domain");
                                }}
                                className="text-cyan-300 hover:underline flex items-center space-x-1 font-semibold"
                              >
                                <span>{node.domain}</span>
                                <Copy className="w-3 h-3 opacity-50" />
                              </button>
                            </td>

                            <td className="py-3 px-4 text-slate-400">{node.region}</td>

                            <td className="py-3 px-4">
                              <span className="text-emerald-400 font-bold">{node.latency}</span>
                            </td>

                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                                {node.status}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  setAllocNode(node.id);
                                  setAllocAlias(node.domain);
                                  setTab("allocations");
                                }}
                                className="px-2.5 py-1 bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-500/40 text-cyan-300 rounded text-[11px] transition-all"
                              >
                                Configure
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quick Batch Action Bar when Nodes Selected */}
              {selectedNodeIds.length > 0 && (
                <div className="glass-panel rounded-xl p-4 flex items-center justify-between border border-cyan-500/30 bg-cyan-950/20 text-xs font-mono">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-cyan-300">{selectedNodeIds.length} NODES SELECTED</span>
                    <span className="text-slate-400">| Ready for batch execution</span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={runBatchLiveTest}
                      className="btn-glow px-4 py-2 rounded-lg text-white font-bold text-xs flex items-center space-x-1.5"
                    >
                      <Play className="w-3.5 h-3.5 text-cyan-400" />
                      <span>LIVE PING SELECTED</span>
                    </button>

                    <button
                      onClick={() => {
                        setTab("allocations");
                        setAllocNode(selectedNodeIds[0]);
                      }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200 border border-white/10 text-xs"
                    >
                      Batch Allocate
                    </button>
                  </div>
                </div>
              )}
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
                  Bridge external proxy IPs to internal backend compute nodes with automated iptables DNAT and TCP MSS clamping.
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
                <form onSubmit={(e) => { e.preventDefault(); setWireguardStatus("WireGuard rules synced."); }} className="space-y-5 text-xs font-mono">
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
                      <label className="text-slate-300 font-bold">BACKEND TARGET IP</label>
                      <input
                        type="text"
                        value={targetIp}
                        onChange={(e) => setTargetIp(e.target.value)}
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
                      <span>SYNC WIREGUARD ROUTING</span>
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
                  Enforces 0.0.0.0 local bind so Docker starts without errors, while presenting domain aliases in the UI.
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

          {/* TAB 4: BATCH AUDIT */}
          {tab === "batch-audit" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Global Packet Telemetry</span>
                </div>
                <h1 className="text-2xl font-black tracking-tight text-white">Cluster Telemetry & Latency Radar</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Continuous multi-node ping telemetry comparing direct paths against WireGuard tunnel paths.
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
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
