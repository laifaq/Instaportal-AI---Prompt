import { createContext, useContext, useState, ReactNode } from 'react';
import { PromptVariant } from '@/services/gemini';
import { ScriptVariant } from '@/services/gemini';

export interface HistoryItem<T> {
  id: string;
  timestamp: number;
  data: T;
}

interface AppState {
  affiliateProductImage: string | null;
  setAffiliateProductImage: (img: string | null) => void;
  affiliateReferenceImage: string | null;
  setAffiliateReferenceImage: (img: string | null) => void;
  affiliateResults: PromptVariant[] | null;
  setAffiliateResults: (results: PromptVariant[] | null) => void;
  
  promptHistory: HistoryItem<PromptVariant[]>[];
  addPromptHistory: (results: PromptVariant[]) => void;
  
  scriptHistory: HistoryItem<ScriptVariant[]>[];
  addScriptHistory: (results: ScriptVariant[]) => void;

  motionHistory: HistoryItem<string[] | any[]>[];
  addMotionHistory: (results: string[] | any[]) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [affiliateProductImage, setAffiliateProductImage] = useState<string | null>(null);
  const [affiliateReferenceImage, setAffiliateReferenceImage] = useState<string | null>(null);
  const [affiliateResults, setAffiliateResults] = useState<PromptVariant[] | null>(null);
  
  const [promptHistory, setPromptHistory] = useState<HistoryItem<PromptVariant[]>[]>([]);
  const [scriptHistory, setScriptHistory] = useState<HistoryItem<ScriptVariant[]>[]>([]);
  const [motionHistory, setMotionHistory] = useState<HistoryItem<string[] | any[]>[]>([]);

  const addPromptHistory = (results: PromptVariant[]) => {
    setPromptHistory(prev => [{ id: Date.now().toString(), timestamp: Date.now(), data: results }, ...prev]);
  };

  const addScriptHistory = (results: ScriptVariant[]) => {
    setScriptHistory(prev => [{ id: Date.now().toString(), timestamp: Date.now(), data: results }, ...prev]);
  };

  const addMotionHistory = (results: string[] | any[]) => {
    setMotionHistory(prev => [{ id: Date.now().toString(), timestamp: Date.now(), data: results }, ...prev]);
  };

  return (
    <AppContext.Provider value={{
      affiliateProductImage, setAffiliateProductImage,
      affiliateReferenceImage, setAffiliateReferenceImage,
      affiliateResults, setAffiliateResults,
      promptHistory, addPromptHistory,
      scriptHistory, addScriptHistory,
      motionHistory, addMotionHistory
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
}
