"use client";

import { useCallback } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { User, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Custom Node ────────────────────────────────────────────────────────────

function CustomNode({ data }: NodeProps) {
  const isCompleted = data.status === "completed";
  const isCurrent = data.status === "current";

  return (
    <div
      className={cn(
        "px-4 py-3 shadow-md rounded-xl border-2 bg-background min-w-[200px]",
        isCompleted
          ? "border-emerald-500 shadow-emerald-500/20"
          : isCurrent
          ? "border-amber-500 shadow-amber-500/20 ring-4 ring-amber-500/10"
          : "border-slate-200 dark:border-zinc-800"
      )}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 !bg-muted-foreground" />
      
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "p-2 rounded-lg",
            isCompleted
              ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400"
              : isCurrent
              ? "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400"
              : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-slate-400"
          )}
        >
          <User className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-sm font-bold">{data.label as string}</h4>
          <p className="text-[10px] text-muted-foreground">{data.role as string}</p>
        </div>
        <div className="ml-auto">
          {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          {isCurrent && <AlertCircle className="w-4 h-4 text-amber-500 animate-pulse" />}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 !bg-muted-foreground" />
    </div>
  );
}

const nodeTypes = {
  customNode: CustomNode,
};

// ─── Initial Data ───────────────────────────────────────────────────────────

const initialNodes = [
  {
    id: "1",
    type: "customNode",
    position: { x: 250, y: 0 },
    data: { label: "Ahmad Riyadi, S.Pd", role: "Kepala Sekolah", status: "completed" },
  },
  {
    id: "2",
    type: "customNode",
    position: { x: 100, y: 150 },
    data: { label: "Budi Santoso, M.Pd", role: "Waka Kurikulum", status: "completed" },
  },
  {
    id: "3",
    type: "customNode",
    position: { x: 400, y: 150 },
    data: { label: "Siti Aminah, S.Pd", role: "Waka Kesiswaan", status: "current" },
  },
  {
    id: "4",
    type: "customNode",
    position: { x: 250, y: 300 },
    data: { label: "Guru Mata Pelajaran", role: "Staf Pengajar", status: "pending" },
  },
];

const initialEdges = [
  { id: "e1-2", source: "1", target: "2", animated: true, style: { stroke: "#10b981", strokeWidth: 2 } },
  { id: "e1-3", source: "1", target: "3", animated: true, style: { stroke: "#10b981", strokeWidth: 2 } },
  { id: "e2-4", source: "2", target: "4", animated: false, style: { strokeWidth: 2 } },
  { id: "e3-4", source: "3", target: "4", animated: false, style: { strokeWidth: 2 } },
];

// ─── Component ──────────────────────────────────────────────────────────────

export function DisposisiFlow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="w-full h-[400px] border border-border rounded-xl overflow-hidden bg-slate-50/50 dark:bg-zinc-950/50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-right"
      >
        <Background gap={16} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
