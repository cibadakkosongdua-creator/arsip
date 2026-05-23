"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Clock, CheckCircle2, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { db } from "@/lib/supabase";
import { toast } from "sonner";
import { useUISound } from "@/hooks/use-ui-sound";

interface SuratMasukItem {
  _dbId: string;
  nomor: string;
  perihal: string;
  asal: string;
  tanggal: string;
  status: "Baru" | "Diproses" | "Selesai";
}

interface KanbanProps {
  data: SuratMasukItem[];
  onStatusChange: (id: string, newStatus: string) => void;
}

const COLUMNS = [
  { id: "Baru", title: "Surat Baru", icon: Inbox, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-200 dark:border-blue-900" },
  { id: "Diproses", title: "Sedang Diproses", icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-200 dark:border-amber-900" },
  { id: "Selesai", title: "Selesai / Diarsipkan", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-200 dark:border-emerald-900" },
];

export function KanbanBoard({ data, onStatusChange }: KanbanProps) {
  const { play } = useUISound();
  const [columns, setColumns] = useState<Record<string, SuratMasukItem[]>>({
    Baru: [],
    Diproses: [],
    Selesai: [],
  });

  useEffect(() => {
    // Group data by status
    const grouped: Record<string, SuratMasukItem[]> = {
      Baru: [],
      Diproses: [],
      Selesai: [],
    };
    
    data.forEach(item => {
      if (grouped[item.status]) {
        grouped[item.status].push(item);
      } else {
        grouped["Baru"].push(item);
      }
    });
    
    setColumns(grouped);
  }, [data]);

  const onDragStart = () => {
    play("click");
  };

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId) {
      // Reordering within the same column
      const newItems = Array.from(columns[source.droppableId]);
      const [reorderedItem] = newItems.splice(source.index, 1);
      newItems.splice(destination.index, 0, reorderedItem);

      setColumns({
        ...columns,
        [source.droppableId]: newItems,
      });
      play("pop");
      return;
    }

    // Moving to a different column
    const sourceItems = Array.from(columns[source.droppableId]);
    const destItems = Array.from(columns[destination.droppableId]);
    const [movedItem] = sourceItems.splice(source.index, 1);
    
    // Optimistic UI update
    movedItem.status = destination.droppableId as any;
    destItems.splice(destination.index, 0, movedItem);

    setColumns({
      ...columns,
      [source.droppableId]: sourceItems,
      [destination.droppableId]: destItems,
    });

    // Notify parent to update DB
    onStatusChange(movedItem._dbId, destination.droppableId);
    
    // Update DB directly here for speed
    const { error } = await db()
      .from("surat_masuk")
      .update({ status: destination.droppableId })
      .eq("id", movedItem._dbId);
      
    if (error) {
      play("error");
      toast.error("Gagal memperbarui status: " + error.message);
    } else {
      if (destination.droppableId === "Selesai") {
        play("success");
      } else {
        play("pop");
      }
      toast.success(`Surat dipindahkan ke "${destination.droppableId}"`);
    }
  };

  return (
    <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full min-h-[600px]">
        {COLUMNS.map((col) => (
          <div key={col.id} className="flex flex-col h-full bg-slate-50/50 dark:bg-zinc-900/30 rounded-2xl p-4 border border-slate-100 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-2">
                <div className={cn("p-2 rounded-lg", col.bg, col.color)}>
                  <col.icon size={18} />
                </div>
                <h3 className="font-semibold text-slate-700 dark:text-slate-200">{col.title}</h3>
              </div>
              <Badge variant="secondary" className="bg-white dark:bg-zinc-800">
                {columns[col.id]?.length || 0}
              </Badge>
            </div>

            <Droppable droppableId={col.id}>
              {(provided, snapshot) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className={cn(
                    "flex-1 overflow-y-auto space-y-3 p-2 rounded-xl transition-colors min-h-[150px]",
                    snapshot.isDraggingOver ? "bg-slate-100 dark:bg-zinc-800/50" : "bg-transparent"
                  )}
                >
                  {columns[col.id]?.map((item, index) => (
                    <Draggable key={item._dbId} draggableId={item._dbId} index={index}>
                      {(provided, snapshot) => (
                        <Card
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={cn(
                            "group cursor-grab active:cursor-grabbing border-slate-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all",
                            snapshot.isDragging ? "shadow-xl border-indigo-500 scale-105 rotate-2" : "bg-white dark:bg-zinc-900"
                          )}
                        >
                          <CardContent className="p-4 space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <Badge variant="outline" className="text-[10px] font-mono shrink-0">
                                {item.nomor}
                              </Badge>
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {item.tanggal}
                              </span>
                            </div>
                            
                            <p className="font-medium text-sm line-clamp-2 leading-snug">
                              {item.perihal}
                            </p>
                            
                            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/50">
                              <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                                <Mail size={12} className="text-slate-500" />
                              </div>
                              <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
                                {item.asal}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
