"use client";

/**
 * useSupabaseTable — Generic hook untuk fetch + CRUD data dari Supabase.
 * Semua halaman tabel menggunakan hook ini sebagai fondasi.
 *
 * Usage:
 *   const { data, isLoading, refresh } = useSupabaseTable("surat_masuk", {
 *     orderBy: "tanggal_terima",
 *     orderAsc: false,
 *   });
 */

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { db } from "@/lib/supabase";

export interface UseSupabaseTableOptions {
  /** Kolom untuk sorting (default: created_at) */
  orderBy?: string;
  /** Ascending = true, Descending = false (default: false) */
  orderAsc?: boolean;
  /** Extra filter: .eq(column, value) */
  filter?: { column: string; value: string | boolean | number };
  /** Jangan auto-fetch saat mount (untuk halaman yang butuh kondisi khusus seperti PIN) */
  skip?: boolean;
}

export function useSupabaseTable<T extends Record<string, unknown>>(
  tableName: string,
  options: UseSupabaseTableOptions = {},
) {
  const {
    orderBy = "created_at",
    orderAsc = false,
    filter,
    skip = false,
  } = options;

  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(!skip);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      let query = db()
        .from(tableName)
        .select("*")
        .order(orderBy, { ascending: orderAsc });

      if (filter) {
        query = query.eq(filter.column, filter.value);
      }

      const { data: rows, error: err } = await query;

      if (err) {
        setError(err.message);
        toast.error(`Gagal memuat data: ${err.message}`);
      } else {
        setData((rows ?? []) as T[]);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Terjadi kesalahan";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [tableName, orderBy, orderAsc, filter]);

  useEffect(() => {
    if (!skip) fetch();
  }, [fetch, skip]);

  // ─── Mutations ──────────────────────────────────────────────────────────────

  const insert = useCallback(
    async (payload: Partial<T>): Promise<T | null> => {
      try {
        const { data: row, error: err } = await db()
          .from(tableName)
          .insert(payload)
          .select()
          .single();
        if (err) {
          toast.error(`Gagal menyimpan: ${err.message}`);
          return null;
        }
        setData((prev) => [row as T, ...prev]);
        return row as T;
      } catch {
        return null;
      }
    },
    [tableName],
  );

  const update = useCallback(
    async (id: string, payload: Partial<T>): Promise<T | null> => {
      try {
        const { data: row, error: err } = await db()
          .from(tableName)
          .update(payload)
          .eq("id", id)
          .select()
          .single();
        if (err) {
          toast.error(`Gagal memperbarui: ${err.message}`);
          return null;
        }
        setData((prev) =>
          prev.map((item) =>
            (item as any).id === id ? (row as T) : item,
          ),
        );
        return row as T;
      } catch {
        return null;
      }
    },
    [tableName],
  );

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const { error: err } = await db().from(tableName).delete().eq("id", id);
        if (err) {
          toast.error(`Gagal menghapus: ${err.message}`);
          return false;
        }
        setData((prev) => prev.filter((item) => (item as any).id !== id));
        return true;
      } catch {
        return false;
      }
    },
    [tableName],
  );

  return {
    data,
    setData,
    isLoading,
    error,
    refresh: fetch,
    insert,
    update,
    remove,
  };
}
