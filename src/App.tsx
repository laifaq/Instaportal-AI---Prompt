import { useState, useEffect } from "react";
import { Sparkles, Mic, Image as ImageIcon, FileText, Video, Wand2, Film } from "lucide-react";
import { PromptAffiliate } from "@/components/tabs/PromptAffiliate";
import { ProductFocus } from "@/components/tabs/ProductFocus";
import { PostGen } from "@/components/tabs/PostGen";
import { Influencer } from "@/components/tabs/Influencer";
import { StoryboardGen } from "@/components/tabs/StoryboardGen";
import { Voice } from "@/components/tabs/Voice";
import { ImageGen } from "@/components/tabs/ImageGen";
import { MotionControl } from "@/components/tabs/MotionControl";
import { ScriptGen } from "@/components/tabs/ScriptGen";
import { MotionGen } from "@/components/tabs/MotionGen";
import { cn } from "@/lib/utils";
import { AppProvider } from "@/context/AppContext";
import { LegalWarningModal } from "@/components/LegalWarningModal";

const MAIN_MENUS = [
  { id: "prompt-gen", label: "Prompt Gen", icon: ImageIcon },
  { id: "motion-gen", label: "Motion Gen", icon: Video },
  { id: "motion-control", label: "Motion Control", icon: Film },
  { id: "script", label: "Script", icon: FileText },
  { id: "image-gen", label: "Image Generator", icon: Wand2 },
  { id: "voice", label: "Voice", icon: Mic },
];

const PROMPT_GEN_TABS = [
  { id: "affiliate", label: "UGC Prompt" },
  { id: "storyboard", label: "Storyboard" },
  { id: "product", label: "Product Focus" },
  { id: "post", label: "Design Clone" },
  { id: "influencer", label: "Influencer" },
];

export default function App() {
  const [activeMenu, setActiveMenu] = useState(MAIN_MENUS[0].id);
  const [activeTab, setActiveTab] = useState(PROMPT_GEN_TABS[0].id);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const hasAccepted = localStorage.getItem('legal_warning_accepted');
    if (!hasAccepted) {
      setIsModalOpen(true);
    }
  }, []);

  const handleCloseModal = () => {
    localStorage.setItem('legal_warning_accepted', 'true');
    setIsModalOpen(false);
  };

  return (
    <AppProvider>
      <LegalWarningModal isOpen={isModalOpen} onClose={handleCloseModal} />
      <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">
              Instaportal AI <span className="text-zinc-500 font-mono text-xs sm:text-sm ml-1">V3.0 BETA</span>
            </h1>
          </div>
          
          {/* Main Navigation (Desktop) */}
          <nav className="hidden md:flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
            {MAIN_MENUS.map((menu) => {
              const Icon = menu.icon;
              return (
                <button
                  key={menu.id}
                  onClick={() => setActiveMenu(menu.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                    activeMenu === menu.id
                      ? "bg-zinc-800 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {menu.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="text-xs font-mono text-emerald-500 hover:text-emerald-400 cursor-pointer"
            >
              Kebijakan
            </button>
          </div>
        </div>
      </header>

      {/* Sub Navigation for Prompt Gen */}
      {activeMenu === "prompt-gen" && (
        <div className="border-b border-zinc-800/50 bg-zinc-900/20 sticky top-16 z-40 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
            {PROMPT_GEN_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "py-3 sm:py-4 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0",
                  activeTab === tab.id
                    ? "border-emerald-500 text-emerald-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-8 md:py-8">
        <div className={cn(activeMenu === "prompt-gen" && activeTab === "affiliate" ? "block" : "hidden")}>
          <PromptAffiliate />
        </div>
        <div className={cn(activeMenu === "prompt-gen" && activeTab === "product" ? "block" : "hidden")}>
          <ProductFocus />
        </div>
        <div className={cn(activeMenu === "prompt-gen" && activeTab === "post" ? "block" : "hidden")}>
          <PostGen />
        </div>
        <div className={cn(activeMenu === "prompt-gen" && activeTab === "influencer" ? "block" : "hidden")}>
          <Influencer />
        </div>
        <div className={cn(activeMenu === "prompt-gen" && activeTab === "storyboard" ? "block" : "hidden")}>
          <StoryboardGen />
        </div>
        
        <div className={cn(activeMenu === "motion-gen" ? "block" : "hidden")}>
          <MotionGen />
        </div>

        <div className={cn(activeMenu === "motion-control" ? "block" : "hidden")}>
          <MotionControl />
        </div>

        <div className={cn(activeMenu === "script" ? "block" : "hidden")}>
          <ScriptGen />
        </div>
        <div className={cn(activeMenu === "image-gen" ? "block" : "hidden")}>
          <ImageGen />
        </div>
        <div className={cn(activeMenu === "voice" ? "block" : "hidden")}>
          <Voice />
        </div>
      </main>

      <footer className="hidden md:block text-center py-6 text-xs font-mono text-zinc-600">
        <div>POWERED BY GEMINI</div>
        <div>Instaportal.ai</div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800 pb-safe">
        <div className="flex items-center justify-around p-2">
          {MAIN_MENUS.map((menu) => {
            const Icon = menu.icon;
            const isActive = activeMenu === menu.id;
            return (
              <button
                key={menu.id}
                onClick={() => setActiveMenu(menu.id)}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-xl min-w-[4rem] transition-all",
                  isActive
                    ? "text-emerald-400"
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                <div className={cn(
                  "p-1.5 rounded-lg transition-all",
                  isActive ? "bg-emerald-500/10" : "bg-transparent"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-medium">{menu.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
    </AppProvider>
  );
}
