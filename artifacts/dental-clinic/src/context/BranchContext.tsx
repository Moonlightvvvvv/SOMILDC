import { createContext, useContext, useEffect, useState } from "react";
import { getBranches, seedDefaultBranches } from "@/lib/services/branches";
import { useAuth } from "@/context/AuthContext";
import type { Branch } from "@/types";

interface BranchContextValue {
  branches: Branch[];
  selectedBranch: Branch | null;
  setSelectedBranch: (branch: Branch | null) => void;
  loading: boolean;
  reload: () => void;
}

const BranchContext = createContext<BranchContextValue | null>(null);

export function BranchProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(false);
  const [tick, setTick] = useState(0);

  const reload = () => setTick((t) => t + 1);

  useEffect(() => {
    // Only load branches when the user is authenticated
    if (!user) {
      setBranches([]);
      setSelectedBranch(null);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        await seedDefaultBranches();
        const list = await getBranches();
        if (cancelled) return;
        setBranches(list);
        setSelectedBranch((prev) => {
          // Keep the current selection if it still exists; otherwise pick first
          if (prev && list.some((b) => b.id === prev.id)) return prev;
          return list[0] ?? null;
        });
      } catch (err) {
        console.error("Failed to load branches", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [user, tick]);

  return (
    <BranchContext.Provider value={{ branches, selectedBranch, setSelectedBranch, loading, reload }}>
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error("useBranch must be used within BranchProvider");
  return ctx;
}
