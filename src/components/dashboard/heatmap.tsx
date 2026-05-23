"use client";

import { useEffect, useState } from "react";
import { ActivityCalendar, ThemeInput } from "react-activity-calendar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { db } from "@/lib/supabase";

interface HeatmapData {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const theme: ThemeInput = {
  light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  dark: ['#27272a', '#064e3b', '#047857', '#10b981', '#34d399'],
};

export function DashboardHeatmap() {
  const [data, setData] = useState<HeatmapData[]>([]);

  useEffect(() => {
    async function loadData() {
      // Get all dates for the past year
      const today = new Date();
      const pastYear = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
      
      const { data: sm } = await db().from("surat_masuk").select("tanggal_terima");
      const { data: sk } = await db().from("surat_keluar").select("tanggal_surat");

      const counts: Record<string, number> = {};
      
      sm?.forEach((item: any) => {
        if (!item.tanggal_terima) return;
        counts[item.tanggal_terima] = (counts[item.tanggal_terima] || 0) + 1;
      });
      
      sk?.forEach((item: any) => {
        if (!item.tanggal_surat) return;
        counts[item.tanggal_surat] = (counts[item.tanggal_surat] || 0) + 1;
      });

      const calendarData: HeatmapData[] = [];
      
      for (let d = new Date(pastYear); d <= today; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const count = counts[dateStr] || 0;
        
        let level: 0 | 1 | 2 | 3 | 4 = 0;
        if (count === 1) level = 1;
        else if (count >= 2 && count <= 3) level = 2;
        else if (count >= 4 && count <= 6) level = 3;
        else if (count > 6) level = 4;

        calendarData.push({
          date: dateStr,
          count,
          level
        });
      }

      setData(calendarData);
    }
    
    loadData();
  }, []);

  return (
    <Card className="w-full border-slate-200/50 dark:border-zinc-800/50 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Calendar size={18} />
          </div>
          <div>
            <CardTitle className="text-lg font-bold">Kalender Aktivitas Persuratan</CardTitle>
            <CardDescription className="mt-0.5 text-sm">
              Heatmap aktivitas harian selama 1 tahun terakhir
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto pb-6">
        <div className="min-w-[800px] flex justify-center">
          {data.length > 0 ? (
            <ActivityCalendar 
              data={data} 
              theme={theme}
              colorScheme="dark"
              labels={{
                months: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
                weekdays: ['M', 'S', 'S', 'R', 'K', 'J', 'S'],
                totalCount: '{{count}} aktivitas dalam 1 tahun terakhir',
                legend: {
                  less: 'Sedikit',
                  more: 'Banyak'
                }
              }}
            />
          ) : (
            <div className="h-[120px] w-full flex items-center justify-center text-muted-foreground animate-pulse">
              Memuat kalender aktivitas...
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
