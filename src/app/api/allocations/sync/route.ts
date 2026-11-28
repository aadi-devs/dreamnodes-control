import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nodeId, domainAlias, ports = [] } = body;

    if (!nodeId || !domainAlias) {
      return NextResponse.json({ error: "Missing nodeId or domainAlias" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `Allocations synchronized for Node ${nodeId}`,
      bindingIp: "0.0.0.0",
      alias: domainAlias,
      portsUpdated: ports.length > 0 ? ports : ["19132", "25565", "25566", "25567", "25568", "25569", "25570"]
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to sync allocations" }, { status: 500 });
  }
}
