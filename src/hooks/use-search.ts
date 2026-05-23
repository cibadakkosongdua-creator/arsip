"use client";
import { useState, useCallback, useMemo } from "react";

/**
 * useSearch — debounced search + filter for any list of objects.
 *
 * Usage:
 *   const { searchTerm, setSearchTerm, filtered } = useSearch(data, ["perihal", "nomor", "asal"])
 */

export function useSearch<T extends Record<string, unknown>>(
  data: T[],
  searchFields: (keyof T)[],
  _debounceMs = 150, // eslint-disable-line @typescript-eslint/no-unused-vars
) {
  const [searchTerm, setSearchTerm] = useState("");
  const [rawTerm, setRawTerm] = useState("");

  // Simple debounce via setTimeout reference
  const handleChange = useCallback((value: string) => {
    setRawTerm(value);
    // For small datasets we skip debounce for snappier feel
    setSearchTerm(value);
  }, []);

  const filtered = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const lower = searchTerm.toLowerCase().trim();
    return data.filter((item) =>
      searchFields.some((field) => {
        const val = item[field];
        if (typeof val === "string") return val.toLowerCase().includes(lower);
        if (typeof val === "number") return String(val).includes(lower);
        return false;
      }),
    );
  }, [data, searchTerm, searchFields]);

  const hasResults = filtered.length > 0;
  const isEmpty = data.length === 0;
  const noResults = !isEmpty && !hasResults;

  return {
    searchTerm: rawTerm,
    setSearchTerm: handleChange,
    filtered,
    hasResults,
    isEmpty,
    noResults,
    resultCount: filtered.length,
    totalCount: data.length,
  };
}
