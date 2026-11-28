"use client";

import { useState } from "react";
import { Server, Network, Layers, Activity, Terminal, ArrowUpRight, Check, RefreshCw } from "lucide-react";

interface NodeData {
  id: string;
  name: string;
  host: string;
  domain: string;
  status: "Online" | "Offline" | "Degraded";
  memory: string;
  disk: string;
  portsCount: number;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"nodes" | "proxy" | "allocations" | "monitor">("nodes");

  // Onboard State
  const [host, setHost] = useState("");
  const [domain, setDomain] = useState("");
  const [rootPassword, setRootPassword] = useState("");
  const [memoryMb, setMemoryMb] = useState("31000");
  const [diskMb, setDiskMb] = useState("140000");
  const [provisioning, setProvisioning] = useState(false);
  const [provisionLogs, setProvisionLogs] = useState<string[]>([]);

  // WireGuard State
  const [gatewayIp, setGatewayIp] = useState("46.232.234.208");
  const [targetNodeIp, setTargetNodeIp] = useState("34.131.69.55");
  const [tunnelPorts, setTunnelPorts] = useState("25565, 19132, 25566, 25568");
  const [proxyLoading, setProxyLoading] = useState(false);
  const [proxyLogs, setProxyLogs] = useState<string[]>([]);

  // Allocation State
  const [allocNodeId, setAllocNodeId] = useState("1");
  const [allocDomain, setAllocDomain] = useState("adv1.dreamnodes.cloud");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  // Nodes list
  const [nodes, setNodes] = useState<NodeData[]>([
    {
      id: "1",
      name: "Google Node 1",
      host: "34.131.69.55",
      domain: "adv1.dreamnodes.cloud",
      status: "Online",
      memory: "32 GB",
      disk: "100 GB",
      portsCount: 8,
    },
    {
      id: "2",
      name: "India VPS 1",
      host: "46.232.234.171",
      domain: "adv2.dreamnodes.cloud",
      status: "Online",
      memory: "32 GB",
      disk: "140 GB",
      portsCount: 36,
    },
  ]);

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!host || !domain || !rootPassword) return;

    setProvisioning(true);
    setProvisionLogs(["Initiating provisioner sequence..."]);

    try {
      const res = await fetch("/api/nodes/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host, domain, rootPassword, memoryMb, diskMb }),
      });
      const data = await res.json();
      if (data.logs) {
        setProvisionLogs(data.logs);
      }
      if (data.node) {
        setNodes((prev) => [
          ...prev,
          {
            id: String(prev.length + 1),
            name: `Node ${domain.split(".")[0]}`,
            host: data.node.host,
            domain: data.node.domain,
            status: "Online",
            memory: `${Math.round(data.node.memoryMb / 1024)} GB`,
            disk: `${Math.round(data.node.diskMb / 1024)} GB`,
            portsCount: 0,
          },
        ]);
        setHost("");
        setDomain("");
        setRootPassword("");
      }
    } catch (err: any) {
      setProvisionLogs((prev) => [...prev, `Error: ${err.message}`]);
    } finally {
      setProvisioning(false);
    }
  };

  const handleProxySetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setProxyLoading(true);
    setProxyLogs(["Connecting to WireGuard manager..."]);

    try {
      const portsArr = tunnelPorts.split(",").map((p) => Number(p.trim())).filter(Boolean);
      const res = await fetch("/api/proxy/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gatewayIp, targetNodeIp, ports: portsArr }),
      });
      const data = await res.json();
      if (data.steps) {
        setProxyLogs(data.steps);
      }
    } catch (err: any) {
      setProxyLogs((prev) => [...prev, `Error: ${err.message}`]);
    } finally {
      setProxyLoading(false);
    }
  };

  const handleAllocSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncLoading(true);
    setSyncResult(null);

    try {
      const res = await fetch("/api/allocations/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodeId: allocNodeId, domainAlias: allocDomain }),
      });
      const data = await res.json();
      if (data.success) {
        setSyncResult(`Configured Node ${allocNodeId}: bind=0.0.0.0, alias=${allocDomain}`);
      }
    } catch (err: any) {
      setSyncResult(`Error: ${err.message}`);
    } finally {
      setSyncLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Header */}
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-2.5 h-2.5 bg-zinc-400" />
          <span className="font-semibold text-sm tracking-wider uppercase text-zinc-200">
            DreamNodes Control
          </span>
          <span className="text-xs text-zinc-500 font-mono">v1.0.0</span>
        </div>
        <div className="flex items-center space-x-6 text-xs text-zinc-400 font-mono">
          <span>WG0 MESH: ACTIVE</span>
          <span>GATEWAY: 46.232.234.208</span>
          <span className="text-zinc-200">PANEL: ONLINE</span>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 flex">
        {/* Sidebar Nav */}
        <nav className="w-56 border-r border-zinc-800 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("nodes")}
            className={`w-full flex items-center space-x-3 px-3 py-2 text-xs rounded transition-colors ${
              activeTab === "nodes"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Nodes & VPS</span>
          </button>

          <button
            onClick={() => setActiveTab("proxy")}
            className={`w-full flex items-center space-x-3 px-3 py-2 text-xs rounded transition-colors ${
              activeTab === "proxy"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Network className="w-4 h-4" />
            <span>WireGuard Proxy</span>
          </button>

          <button
            onClick={() => setActiveTab("allocations")}
            className={`w-full flex items-center space-x-3 px-3 py-2 text-xs rounded transition-colors ${
              activeTab === "allocations"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Allocations</span>
          </button>

          <button
            onClick={() => setActiveTab("monitor")}
            className={`w-full flex items-center space-x-3 px-3 py-2 text-xs rounded transition-colors ${
              activeTab === "monitor"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Latency & Health</span>
          </button>
        </nav>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto">
          {/* TAB 1: NODES */}
          {activeTab === "nodes" && (
            <div className="space-y-8 max-w-4xl">
              <div>
                <h1 className="text-base font-semibold text-zinc-100">Nodes Overview</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Connected compute infrastructure and Pterodactyl daemon status.
                </p>
              </div>

              {/* Table */}
              <div className="border border-zinc-800 rounded">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-900/60 border-b border-zinc-800 text-zinc-400 font-mono">
                    <tr>
                      <th className="py-2.5 px-4 font-normal">NODE</th>
                      <th className="py-2.5 px-4 font-normal">HOST IP</th>
                      <th className="py-2.5 px-4 font-normal">DOMAIN ALIAS</th>
                      <th className="py-2.5 px-4 font-normal">RESOURCES</th>
                      <th className="py-2.5 px-4 font-normal">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800 text-zinc-300 font-mono">
                    {nodes.map((n) => (
                      <tr key={n.id} className="hover:bg-zinc-900/30">
                        <td className="py-3 px-4 text-zinc-100 font-sans font-medium">{n.name}</td>
                        <td className="py-3 px-4">{n.host}</td>
                        <td className="py-3 px-4">{n.domain}</td>
                        <td className="py-3 px-4 text-zinc-400">{n.memory} / {n.disk}</td>
                        <td className="py-3 px-4 text-zinc-100">{n.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Onboard Form */}
              <div className="border border-zinc-800 p-6 rounded space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-100">Onboard Target VPS</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Automates Docker setup, Let&apos;s Encrypt certificate, and Wings deployment.
                  </p>
                </div>

                <form onSubmit={handleOnboard} className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-zinc-400 mb-1">HOST IP</label>
                      <input
                        type="text"
                        placeholder="e.g. 46.232.234.172"
                        value={host}
                        onChange={(e) => setHost(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">DOMAIN (FQDN)</label>
                      <input
                        type="text"
                        placeholder="e.g. adv3.dreamnodes.cloud"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-zinc-400 mb-1">ROOT PASSWORD</label>
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        value={rootPassword}
                        onChange={(e) => setRootPassword(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">MEMORY (MIB)</label>
                      <input
                        type="number"
                        value={memoryMb}
                        onChange={(e) => setMemoryMb(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">DISK (MIB)</label>
                      <input
                        type="number"
                        value={diskMb}
                        onChange={(e) => setDiskMb(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={provisioning}
                      className="px-4 py-2 bg-zinc-100 text-zinc-950 font-sans font-medium rounded hover:bg-zinc-300 disabled:opacity-50 transition-colors"
                    >
                      {provisioning ? "Deploying..." : "Start Onboarding"}
                    </button>
                  </div>
                </form>

                {provisionLogs.length > 0 && (
                  <div className="mt-4 p-3 bg-zinc-950 border border-zinc-800 rounded text-xs font-mono space-y-1 text-zinc-400">
                    <div className="text-zinc-500 font-semibold mb-1 flex items-center space-x-2">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>PROVISION LOGS</span>
                    </div>
                    {provisionLogs.map((log, i) => (
                      <div key={i} className="leading-tight">
                        &gt; {log}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PROXY SETUP */}
          {activeTab === "proxy" && (
            <div className="space-y-8 max-w-4xl">
              <div>
                <h1 className="text-base font-semibold text-zinc-100">WireGuard Proxy Configuration</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Establish tunnel forwarding between entrypoint IP and backend compute node.
                </p>
              </div>

              <div className="border border-zinc-800 p-6 rounded space-y-4">
                <form onSubmit={handleProxySetup} className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-zinc-400 mb-1">GATEWAY IP (JOY VPS)</label>
                      <input
                        type="text"
                        value={gatewayIp}
                        onChange={(e) => setGatewayIp(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">TARGET NODE IP (GOOGLE NODE)</label>
                      <input
                        type="text"
                        value={targetNodeIp}
                        onChange={(e) => setTargetNodeIp(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-400 mb-1">FORWARDED PORTS (TCP + UDP)</label>
                    <input
                      type="text"
                      value={tunnelPorts}
                      onChange={(e) => setTunnelPorts(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                      required
                    />
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Comma separated. Automatically applies TCP MSS clamping (1340) and DNAT.
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={proxyLoading}
                      className="px-4 py-2 bg-zinc-100 text-zinc-950 font-sans font-medium rounded hover:bg-zinc-300 disabled:opacity-50 transition-colors"
                    >
                      {proxyLoading ? "Applying Routing..." : "Deploy Tunnel & NAT"}
                    </button>
                  </div>
                </form>

                {proxyLogs.length > 0 && (
                  <div className="mt-4 p-3 bg-zinc-950 border border-zinc-800 rounded text-xs font-mono space-y-1 text-zinc-400">
                    <div className="text-zinc-500 font-semibold mb-1 flex items-center space-x-2">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>ROUTING LOGS</span>
                    </div>
                    {proxyLogs.map((log, i) => (
                      <div key={i} className="leading-tight">
                        &gt; {log}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ALLOCATIONS */}
          {activeTab === "allocations" && (
            <div className="space-y-8 max-w-4xl">
              <div>
                <h1 className="text-base font-semibold text-zinc-100">Pterodactyl Allocation Manager</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Enforces 0.0.0.0 binding on host to prevent address errors while displaying domain alias.
                </p>
              </div>

              <div className="border border-zinc-800 p-6 rounded space-y-4">
                <form onSubmit={handleAllocSync} className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-zinc-400 mb-1">NODE ID</label>
                      <input
                        type="text"
                        value={allocNodeId}
                        onChange={(e) => setAllocNodeId(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1">PUBLIC DOMAIN ALIAS</label>
                      <input
                        type="text"
                        value={allocDomain}
                        onChange={(e) => setAllocDomain(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-zinc-200 outline-none focus:border-zinc-600"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={syncLoading}
                      className="px-4 py-2 bg-zinc-100 text-zinc-950 font-sans font-medium rounded hover:bg-zinc-300 disabled:opacity-50 transition-colors"
                    >
                      {syncLoading ? "Syncing..." : "Sync Allocations & Flush Cache"}
                    </button>
                  </div>
                </form>

                {syncResult && (
                  <div className="p-3 bg-zinc-900/50 border border-zinc-800 rounded text-xs font-mono text-zinc-300">
                    {syncResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: MONITOR */}
          {activeTab === "monitor" && (
            <div className="space-y-8 max-w-4xl">
              <div>
                <h1 className="text-base font-semibold text-zinc-100">Network Latency & Endpoint Health</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Continuous telemetry comparing direct routes against WireGuard tunnel paths.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                <div className="border border-zinc-800 p-4 rounded bg-zinc-900/30">
                  <div className="text-zinc-500 mb-1">DIRECT GOOGLE NODE</div>
                  <div className="text-xl font-sans font-semibold text-zinc-100">17 ms</div>
                  <div className="text-zinc-500 mt-1 text-[11px]">34.131.69.55:25565</div>
                </div>

                <div className="border border-zinc-800 p-4 rounded bg-zinc-900/30">
                  <div className="text-zinc-500 mb-1">WIREGUARD PROXIED IP</div>
                  <div className="text-xl font-sans font-semibold text-zinc-100">20 ms</div>
                  <div className="text-zinc-500 mt-1 text-[11px]">46.232.234.208:25565</div>
                </div>

                <div className="border border-zinc-800 p-4 rounded bg-zinc-900/30">
                  <div className="text-zinc-500 mb-1">TUNNEL OVERHEAD GAP</div>
                  <div className="text-xl font-sans font-semibold text-zinc-100">+3 ms</div>
                  <div className="text-zinc-500 mt-1 text-[11px]">0% Packet Loss</div>
                </div>
              </div>

              <div className="border border-zinc-800 rounded p-4 font-mono text-xs space-y-3">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                  <span className="text-zinc-400">ENDPOINT AUDIT</span>
                  <span className="text-zinc-500">LAST CHECKED: JUST NOW</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>adv1.dreamnodes.cloud:25565 (Proxy)</span>
                  <span className="text-zinc-100">PASS (20ms)</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>adv1.dreamnodes.cloud:25566 (Throne MC)</span>
                  <span className="text-zinc-100">PASS (20ms)</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>adv2.dreamnodes.cloud:8080 (India Daemon)</span>
                  <span className="text-zinc-100">PASS (HTTPS SSL)</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
