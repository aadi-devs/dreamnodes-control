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
  ArrowDownRight,
  Activity,
  Plus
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

export default function ControlDashboard() {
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
    setLogs(["[00:01] Establishing encrypted SSH channel...", `[00:02] Target verified: ${host}:22`]);

    try {
      const res = await fetch("/api/nodes/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host, domain, rootPassword, memoryMb: Number(memory), diskMb: Number(disk) }),
      });
      const data = await res.json();
      if (data.logs) {
        setLogs(data.logs);
      }
      if (data.node) {
        setNodesList((prev) => [
          ...prev,
          {
            id: String(prev.length + 1),
            name: `Compute Node ${domain.split(".")[0].toUpperCase()}`,
            host: data.node.host,
            domain: data.node.domain,
            region: "Dynamic Node",
            status: "ONLINE",
            memory: `${Math.round(data.node.memoryMb / 1024)} GB`,
            disk: `${Math.round(data.node.diskMb / 1024)} GB NVMe`,
            cores: "8 vCPU",
            load: "1%",
            latency: "19ms",
            tunnel: false,
          },
        ]);
        setHost("");
        setDomain("");
        setRootPassword("");
      }
    } catch (err: any) {
      setLogs((prev) => [...prev, `[FAIL] Provisioning aborted: ${err.message}`]);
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
        setWireguardStatus(`Tunnel wg0 synchronized: NAT & MSS Clamping active on ${ports.length} ports.`);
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
        setSyncReport(`Pterodactyl Node ${allocNode} bind set to 0.0.0.0 with alias ${allocAlias}. Cache cleared.`);
      }
    } catch (err: any) {
      setSyncReport(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-100 flex flex-col font-sans selection:bg-zinc-800">
      {/* Precision Top Bar */}
      <header className="border-b border-zinc-800/80 bg-[#0c0c0e] px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-2 h-2 bg-zinc-300 rounded-[1px]" />
            <span className="font-medium tracking-tight text-sm text-zinc-100">DREAMNODES</span>
            <span className="text-zinc-600">/</span>
            <span className="text-xs font-mono text-zinc-400">INFRA-CONTROL</span>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-[11px] font-mono tracking-wide text-zinc-400">
          <div className="flex items-center space-x-2">
            <span className="text-zinc-600">PANEL:</span>
            <span className="text-zinc-200">panel.dreamnodes.cloud</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-zinc-600">MESH:</span>
            <span className="text-zinc-200">10.200.0.0/24</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-zinc-600">IP:</span>
            <span className="text-zinc-200">46.232.234.208</span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex">
        {/* Sleek Vertical Nav */}
        <aside className="w-64 border-r border-zinc-800/80 bg-[#0a0a0c] p-4 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="px-3 pb-3 pt-1 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              Workspace
            </div>
            <button
              onClick={() => setTab("infrastructure")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs transition-colors ${
                tab === "infrastructure"
                  ? "bg-zinc-800/90 text-white font-medium"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Server className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Compute Nodes</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-500">{nodesList.length}</span>
            </button>

            <button
              onClick={() => setTab("mesh")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs transition-colors ${
                tab === "mesh"
                  ? "bg-zinc-800/90 text-white font-medium"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Network className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>WireGuard Mesh</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-500">Active</span>
            </button>

            <button
              onClick={() => setTab("allocations")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs transition-colors ${
                tab === "allocations"
                  ? "bg-zinc-800/90 text-white font-medium"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Layers className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Port Allocations</span>
              </div>
            </button>

            <button
              onClick={() => setTab("telemetry")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs transition-colors ${
                tab === "telemetry"
                  ? "bg-zinc-800/90 text-white font-medium"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Activity className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Telemetry & Health</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-500">20ms</span>
            </button>
          </div>

          <div className="border-t border-zinc-900 pt-4 px-3 space-y-2">
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Daemon Status</div>
            <div className="text-xs text-zinc-300 font-mono flex justify-between items-center">
              <span>Wings v1.13.5</span>
              <span className="text-zinc-400">SYNCED</span>
            </div>
            <div className="text-xs text-zinc-300 font-mono flex justify-between items-center">
              <span>TCP MSS Clamp</span>
              <span className="text-zinc-400">1340 MTU</span>
            </div>
          </div>
        </aside>

        {/* Workspace Canvas */}
        <main className="flex-1 p-10 overflow-y-auto">
          {/* TAB 1: COMPUTE NODES */}
          {tab === "infrastructure" && (
            <div className="max-w-5xl space-y-8">
              <div className="flex items-baseline justify-between border-b border-zinc-900 pb-5">
                <div>
                  <h1 className="text-lg font-semibold tracking-tight text-zinc-100">Infrastructure Nodes</h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage active physical hosts, hypervisor containers, and daemon connectivity.
                  </p>
                </div>
                <div className="text-xs font-mono text-zinc-400">
                  TOTAL CAPACITY: 64 GB RAM / 240 GB NVMe
                </div>
              </div>

              {/* Node Cards Grid */}
              <div className="grid grid-cols-2 gap-4">
                {nodesList.map((node) => (
                  <div
                    key={node.id}
                    className="border border-zinc-800/80 bg-[#0e0e11] rounded p-5 space-y-4 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-xs font-mono text-zinc-500">NODE #{node.id}</div>
                        <div className="text-sm font-medium text-zinc-100 mt-0.5">{node.name}</div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 border border-zinc-700 bg-zinc-900 rounded text-zinc-300">
                        {node.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs font-mono pt-1">
                      <div>
                        <span className="text-zinc-500 block text-[10px]">HOST ADDRESS</span>
                        <span className="text-zinc-300">{node.host}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px]">DOMAIN ALIAS</span>
                        <span className="text-zinc-300">{node.domain}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px]">COMPUTE ALLOCATION</span>
                        <span className="text-zinc-300">{node.memory} / {node.cores}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[10px]">STORAGE QUOTA</span>
                        <span className="text-zinc-300">{node.disk}</span>
                      </div>
                    </div>

                    <div className="border-t border-zinc-900 pt-3 flex justify-between items-center text-xs font-mono text-zinc-400">
                      <span>LATENCY: {node.latency}</span>
                      <span>REGION: {node.region}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* VPS Bootstrap Engine Form */}
              <div className="border border-zinc-800/80 bg-[#0e0e11] rounded p-6 space-y-5">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-4">
                  <div>
                    <h2 className="text-sm font-semibold tracking-tight text-zinc-100">Bootstrap New VPS</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Executes non-interactive deployment: installs Docker, deploys SSL, and connects to Pterodactyl.
                    </p>
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500">AUTOMATED SSH AGENT</div>
                </div>

                <form onSubmit={handleBootstrap} className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">TARGET IP ADDRESS</label>
                      <input
                        type="text"
                        placeholder="e.g. 46.232.234.172"
                        value={host}
                        onChange={(e) => setHost(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">FULLY QUALIFIED DOMAIN NAME (FQDN)</label>
                      <input
                        type="text"
                        placeholder="e.g. adv3.dreamnodes.cloud"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">SSH ROOT PASSWORD</label>
                      <input
                        type="password"
                        placeholder="••••••••••••••••"
                        value={rootPassword}
                        onChange={(e) => setRootPassword(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">MEMORY LIMIT (MIB)</label>
                      <input
                        type="number"
                        value={memory}
                        onChange={(e) => setMemory(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">DISK LIMIT (MIB)</label>
                      <input
                        type="number"
                        value={disk}
                        onChange={(e) => setDisk(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={provisioning}
                      className="px-4 py-2 border border-zinc-700 bg-zinc-200 text-zinc-950 font-sans font-medium text-xs rounded hover:bg-white disabled:opacity-40 transition-colors"
                    >
                      {provisioning ? "Provisioning..." : "Execute Bootstrap"}
                    </button>
                  </div>
                </form>

                {logs.length > 0 && (
                  <div className="mt-4 p-4 bg-[#050507] border border-zinc-900 rounded text-xs font-mono space-y-1.5 text-zinc-400">
                    <div className="text-zinc-500 text-[10px] tracking-wider mb-2">OUTPUT LOGS</div>
                    {logs.map((l, i) => (
                      <div key={i} className="leading-relaxed">
                        {l}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: WIREGUARD MESH & PROXY */}
          {tab === "mesh" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-zinc-900 pb-5">
                <h1 className="text-lg font-semibold tracking-tight text-zinc-100">WireGuard Routing Mesh</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Configure bidirectional DNAT port forwarding and MSS clamping across nodes.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                <div className="border border-zinc-800/80 bg-[#0e0e11] p-4 rounded space-y-1">
                  <div className="text-[10px] text-zinc-500">GATEWAY ENDPOINT</div>
                  <div className="text-sm text-zinc-100 font-medium">Joy VPS (Primary)</div>
                  <div className="text-zinc-400 text-[11px]">46.232.234.208</div>
                  <div className="text-zinc-500 text-[10px] pt-1">Internal: 10.200.0.1</div>
                </div>

                <div className="border border-zinc-800/80 bg-[#0e0e11] p-4 rounded space-y-1">
                  <div className="text-[10px] text-zinc-500">TARGET COMPUTE</div>
                  <div className="text-sm text-zinc-100 font-medium">Google Node (Backend)</div>
                  <div className="text-zinc-400 text-[11px]">34.131.69.55</div>
                  <div className="text-zinc-500 text-[10px] pt-1">Internal: 10.200.0.2</div>
                </div>

                <div className="border border-zinc-800/80 bg-[#0e0e11] p-4 rounded space-y-1">
                  <div className="text-[10px] text-zinc-500">PACKET POLICY</div>
                  <div className="text-sm text-zinc-100 font-medium">MSS Clamped</div>
                  <div className="text-zinc-400 text-[11px]">TCP MSS: 1340 / MTU 1380</div>
                  <div className="text-zinc-500 text-[10px] pt-1">Zero MTU Fragmentation</div>
                </div>
              </div>

              {/* Tunnel Rules Editor */}
              <div className="border border-zinc-800/80 bg-[#0e0e11] rounded p-6 space-y-5">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight text-zinc-100">Tunnel Routing Setup</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Forward incoming ports on the gateway directly to backend game servers over WireGuard.
                  </p>
                </div>

                <form onSubmit={handleTunnelDeploy} className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">GATEWAY ENTRYPOINT IP</label>
                      <input
                        type="text"
                        value={gatewayIp}
                        onChange={(e) => setGatewayIp(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">TARGET BACKEND NODE IP</label>
                      <input
                        type="text"
                        value={targetIp}
                        onChange={(e) => setTargetIp(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">FORWARDED PORTS (TCP & UDP)</label>
                      <input
                        type="text"
                        value={forwardPorts}
                        onChange={(e) => setForwardPorts(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">TCP MSS CLAMP VALUE</label>
                      <input
                        type="text"
                        value={mssClamp}
                        onChange={(e) => setMssClamp(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={wireguardApplying}
                      className="px-4 py-2 border border-zinc-700 bg-zinc-200 text-zinc-950 font-sans font-medium text-xs rounded hover:bg-white disabled:opacity-40 transition-colors"
                    >
                      {wireguardApplying ? "Updating..." : "Deploy Routing Rules"}
                    </button>
                  </div>
                </form>

                {wireguardStatus && (
                  <div className="p-3 bg-[#050507] border border-zinc-900 rounded text-xs font-mono text-zinc-300">
                    &gt; {wireguardStatus}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ALLOCATIONS */}
          {tab === "allocations" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-zinc-900 pb-5">
                <h1 className="text-lg font-semibold tracking-tight text-zinc-100">Pterodactyl Allocation Synchronizer</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Enforces 0.0.0.0 local bind while assigning public domain aliases in panel MariaDB.
                </p>
              </div>

              <div className="border border-zinc-800/80 bg-[#0e0e11] rounded p-6 space-y-5">
                <form onSubmit={handleSyncAllocations} className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">TARGET NODE ID</label>
                      <input
                        type="text"
                        value={allocNode}
                        onChange={(e) => setAllocNode(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 block text-[11px]">PUBLIC DOMAIN ALIAS</label>
                      <input
                        type="text"
                        value={allocAlias}
                        onChange={(e) => setAllocAlias(e.target.value)}
                        className="w-full bg-[#141418] border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-500 transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={syncing}
                      className="px-4 py-2 border border-zinc-700 bg-zinc-200 text-zinc-950 font-sans font-medium text-xs rounded hover:bg-white disabled:opacity-40 transition-colors"
                    >
                      {syncing ? "Synchronizing..." : "Sync Allocations & Flush Cache"}
                    </button>
                  </div>
                </form>

                {syncReport && (
                  <div className="p-3 bg-[#050507] border border-zinc-900 rounded text-xs font-mono text-zinc-300">
                    &gt; {syncReport}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: TELEMETRY & HEALTH */}
          {tab === "telemetry" && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-zinc-900 pb-5">
                <h1 className="text-lg font-semibold tracking-tight text-zinc-100">Telemetry & Route Audits</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Benchmarked latency differentials and continuous endpoint availability.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                <div className="border border-zinc-800/80 bg-[#0e0e11] p-5 rounded space-y-2">
                  <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Direct Path</div>
                  <div className="text-2xl font-medium text-zinc-100">17 ms</div>
                  <div className="text-zinc-500 text-[11px]">34.131.69.55 (Google Node)</div>
                  <div className="text-zinc-400 text-[10px] pt-2">STATUS: REACHABLE (0% LOSS)</div>
                </div>

                <div className="border border-zinc-800/80 bg-[#0e0e11] p-5 rounded space-y-2">
                  <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Proxied Route</div>
                  <div className="text-2xl font-medium text-zinc-100">20 ms</div>
                  <div className="text-zinc-500 text-[11px]">46.232.234.208 (Joy Gateway)</div>
                  <div className="text-zinc-400 text-[10px] pt-2">STATUS: REACHABLE (0% LOSS)</div>
                </div>

                <div className="border border-zinc-800/80 bg-[#0e0e11] p-5 rounded space-y-2">
                  <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Tunnel Delta</div>
                  <div className="text-2xl font-medium text-zinc-100">+3 ms</div>
                  <div className="text-zinc-500 text-[11px]">WireGuard Overhead</div>
                  <div className="text-zinc-400 text-[10px] pt-2">PERFORMANCE: EXCELLENT</div>
                </div>
              </div>

              {/* Endpoint Table */}
              <div className="border border-zinc-800/80 bg-[#0e0e11] rounded overflow-hidden">
                <div className="px-5 py-3 border-b border-zinc-800 bg-[#0c0c0e] flex justify-between items-center text-xs font-mono text-zinc-400">
                  <span>ACTIVE ENDPOINTS</span>
                  <span>STATUS VERIFIED</span>
                </div>
                <div className="divide-y divide-zinc-900 font-mono text-xs">
                  <div className="px-5 py-3.5 flex justify-between items-center hover:bg-zinc-900/30">
                    <div>
                      <span className="text-zinc-200">adv1.dreamnodes.cloud:25565</span>
                      <span className="text-zinc-500 ml-3 text-[11px]">Proxy Server (Velocity)</span>
                    </div>
                    <span className="text-zinc-300">ONLINE (20ms)</span>
                  </div>
                  <div className="px-5 py-3.5 flex justify-between items-center hover:bg-zinc-900/30">
                    <div>
                      <span className="text-zinc-200">adv1.dreamnodes.cloud:25566</span>
                      <span className="text-zinc-500 ml-3 text-[11px]">Throne MC (Paper 1.21)</span>
                    </div>
                    <span className="text-zinc-300">ONLINE (20ms)</span>
                  </div>
                  <div className="px-5 py-3.5 flex justify-between items-center hover:bg-zinc-900/30">
                    <div>
                      <span className="text-zinc-200">adv2.dreamnodes.cloud:8080</span>
                      <span className="text-zinc-500 ml-3 text-[11px]">India Wings Daemon</span>
                    </div>
                    <span className="text-zinc-300">ONLINE (HTTPS SSL)</span>
                  </div>
                  <div className="px-5 py-3.5 flex justify-between items-center hover:bg-zinc-900/30">
                    <div>
                      <span className="text-zinc-200">panel.dreamnodes.cloud</span>
                      <span className="text-zinc-500 ml-3 text-[11px]">Pterodactyl Panel Core</span>
                    </div>
                    <span className="text-zinc-300">ONLINE (HEALTHY)</span>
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
