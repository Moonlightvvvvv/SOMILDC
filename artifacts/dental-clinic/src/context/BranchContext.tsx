import { createContext, useContext, useEffect, useState } from "react";
import { getBranches, seedDefaultBranches } from "@/lib/services/branches";
import type { Branch } from "@/types";

interface BranchContextValue {
  branches: Branch[];
  selectedBranch: Branch | null;
  setSelectedBranch: (branch: Branch | null) => void;
  loading: boolean;
}

const BranchContext = createContext<BranchContextValue | null>(null);

export function BranchProvider({ children }: { children: React.ReactNode }) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        await seedDefaultBranches();
        const list = await getBranches();
        setBranches(list);
        if (list.length > 0 && !selectedBranch) {
          setSelectedBranch(list[0]);
        }
      } catch (err) {
        console.error("Failed to load branches", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <BranchContext.Provider value={{ branches, selectedBranch, setSelectedBranch, loading }}>
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error("useBranch must be used within BranchProvider");
  return ctx;
}
