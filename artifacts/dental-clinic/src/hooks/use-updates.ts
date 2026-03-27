import { useState, useEffect } from "react";

export interface ClinicUpdate {
  id: string;
  date: string;
  patients: number;
  treatments: string;
  notes: string;
  createdAt: number;
}

const STORAGE_KEY = "clinic_daily_updates";

function loadUpdates(): ClinicUpdate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ClinicUpdate[];
  } catch {
    return [];
  }
}

function saveUpdates(updates: ClinicUpdate[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updates));
}

export function useUpdates() {
  const [updates, setUpdates] = useState<ClinicUpdate[]>(loadUpdates);

  const addUpdate = (update: Omit<ClinicUpdate, "id" | "createdAt">) => {
    const newUpdate: ClinicUpdate = {
      ...update,
      id: Date.now().toString(),
      createdAt: Date.now(),
    };
    setUpdates((prev) => {
      const next = [newUpdate, ...prev];
      saveUpdates(next);
      return next;
    });
  };

  const deleteUpdate = (id: string) => {
    setUpdates((prev) => {
      const next = prev.filter((u) => u.id !== id);
      saveUpdates(next);
      return next;
    });
  };

  useEffect(() => {
    const onStorage = () => setUpdates(loadUpdates());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const sorted = [...updates].sort((a, b) => b.createdAt - a.createdAt);
  return { updates: sorted, addUpdate, deleteUpdate };
}
