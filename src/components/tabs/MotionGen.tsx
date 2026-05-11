import { useState } from "react";
import { Upload, Loader2, Video, Sparkles, Copy, Check, Zap, Code, X, History } from "lucide-react";
import { cn } from "@/lib/utils";
import { generateQuickMotionPrompts, generateJsonMotionPrompts } from "@/services/gemini";
import { useAppContext } from "@/context/AppContext";

export function MotionGen() {
  const { motionHistory, addMotionHistory } = useAppContext();
  const [activeTab, setActiveTab] = useState<"quick" | "json">("quick");
  const [showHistory, setShowHistory] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [image2, setImage2] = useState<string | null>(null);
  
  // Quick Prompt State
  const [duration, setDuration] = useState("5s");
  const [action, setAction] = useState("");
  
  // JSON Prompt State
  const [dialogue, setDialogue] = useState("");
  const [scriptMode, setScriptMode] = useState<"auto" | "manual">("manual");
  const [sceneCount, setSceneCount] = useState<number>(3);
  const [isMultiShot, setIsMultiShot] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [quickResults, setQuickResults] = useState<string[] | null>(null);
  const [jsonResults, setJsonResults] = useState<any[] | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const DURATIONS = ["5s", "8s", "10s"];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isSecondImage: boolean = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isSecondImage) {
          setImage2(reader.result as string);
        } else {
          setImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateQuick = async () => {
    if (!image) return;
    setIsGenerating(true);
    setQuickResults(null);
    setJsonResults(null);
    try {
      const output = await generateQuickMotionPrompts({
        image,
        image2,
        duration,
        action,
      });
      setQuickResults(output);
      addMotionHistory(output);
    } catch (error: any) {
      console.error(error);
      if (error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED")) {
        alert("API Quota Exceeded. Please try again later or check your Gemini API billing details.");
      } else {
        alert("Failed to generate quick motion prompts. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateJson = async () => {
    if (!image || !dialogue) return;
    setIsGenerating(true);
    setQuickResults(null);
    setJsonResults(null);
    try {
      const output = await generateJsonMotionPrompts({
        image,
        image2,
        dialogue: scriptMode === "manual" ? dialogue : "",
        action,
        scriptMode,
        sceneCount: isMultiShot ? sceneCount : 1,
      });
      setJsonResults(output);
      addMotionHistory(output);
    } catch (error: any) {
      console.error(error);
      if (error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED")) {
        alert("API Quota Exceeded. Please try again later or check your Gemini API billing details.");
      } else {
        alert("Failed to generate JSON motion prompts. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
    alert("Prompt copied to clipboard!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column - Controls */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Tabs */}
        <div className="flex p-1 bg-zinc-900/50 rounded-xl border border-zinc-800/50">
          <button
            onClick={() => setActiveTab("quick")}
            className={cn(
              "flex-1 py-2.5 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2",
              activeTab === "quick" ? "bg-zinc-800 text-zinc-100 shadow-sm" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <Zap className="w-4 h-4" />
            Quick Prompt
          </button>
          <button
            onClick={() => setActiveTab("json")}
            className={cn(
              "flex-1 py-2.5 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2",
              activeTab === "json" ? "bg-zinc-800 text-zinc-100 shadow-sm" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <Code className="w-4 h-4" />
            JSON Prompt
          </button>
        </div>

        <section className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">
              {activeTab === "quick" ? "Images to Animate" : "Reference Images"}
            </label>
            <p className="text-[10px] text-zinc-500 mb-2">Upload 1 image for standard motion, or 2 images for Frame-to-Frame Interpolation.</p>
            
            <div className="grid grid-cols-2 gap-3">
              {/* First Image */}
              <div className="relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, false)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={cn(
                  "border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-all overflow-hidden relative",
                  image ? "h-32 border-emerald-500/50" : "h-32 border-zinc-800 group-hover:border-zinc-700 bg-zinc-900"
                )}>
                  {image ? (
                    <>
                      <img src={image} alt="First Frame" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute top-1 left-1 bg-black/60 backdrop-blur-sm text-[10px] font-medium px-1.5 py-0.5 rounded text-zinc-300">Start</div>
                      <button 
                        onClick={(e) => { e.preventDefault(); setImage(null); }}
                        className="absolute top-1 right-1 bg-black/60 hover:bg-red-500/80 p-1 rounded-full text-white transition-colors z-20"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center space-y-2">
                      <Upload className="w-5 h-5 text-zinc-500 mx-auto" />
                      <p className="text-[10px] text-zinc-500">First Frame</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Second Image */}
              <div className="relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, true)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={cn(
                  "border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-all overflow-hidden relative",
                  image2 ? "h-32 border-emerald-500/50" : "h-32 border-zinc-800 group-hover:border-zinc-700 bg-zinc-900"
                )}>
                  {image2 ? (
                    <>
                      <img src={image2} alt="Last Frame" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute top-1 left-1 bg-black/60 backdrop-blur-sm text-[10px] font-medium px-1.5 py-0.5 rounded text-zinc-300">End</div>
                      <button 
                        onClick={(e) => { e.preventDefault(); setImage2(null); }}
                        className="absolute top-1 right-1 bg-black/60 hover:bg-red-500/80 p-1 rounded-full text-white transition-colors z-20"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center space-y-2">
                      <Upload className="w-5 h-5 text-zinc-500 mx-auto" />
                      <p className="text-[10px] text-zinc-500">Last Frame (Opt)</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {activeTab === "quick" ? (
            <>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                >
                  {DURATIONS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Action (Optional)</label>
                <textarea
                  placeholder="e.g., Camera pans slowly to the right..."
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[80px] focus:outline-none focus:border-emerald-500/50 resize-y"
                />
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Action (Optional)</label>
                <textarea
                  placeholder="e.g., Tersenyum ke kamera sambil memegang produk..."
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[80px] focus:outline-none focus:border-emerald-500/50 resize-y"
                />
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-400">Script Generation Mode</label>
                  <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                    <button
                      onClick={() => setScriptMode("auto")}
                      className={cn(
                        "flex-1 py-2 text-xs font-medium rounded-lg transition-all",
                        scriptMode === "auto" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      AI Auto Script
                    </button>
                    <button
                      onClick={() => setScriptMode("manual")}
                      className={cn(
                        "flex-1 py-2 text-xs font-medium rounded-lg transition-all",
                        scriptMode === "manual" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      Manual Script
                    </button>
                  </div>
                </div>

                {scriptMode === "manual" && (
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-400">Dialogue / Script</label>
                    <textarea
                      placeholder="e.g., Jujur, ini secakep itu! Kalian harus punya sih ini..."
                      value={dialogue}
                      onChange={(e) => setDialogue(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[120px] focus:outline-none focus:border-emerald-500/50 resize-y"
                    />
                    <p className="text-[10px] text-zinc-500">The script will be split across the scenes you choose below.</p>
                  </div>
                )}
                
                <div className="flex items-center justify-between p-3 bg-zinc-900 rounded-lg border border-zinc-800">
                  <div className="space-y-0.5">
                    <label className="text-sm font-medium text-zinc-300">Multi-Scene Mode</label>
                    <p className="text-xs text-zinc-500">Generate a sequence of prompts</p>
                  </div>
                  <button
                    onClick={() => setIsMultiShot(!isMultiShot)}
                    className={cn(
                      "w-11 h-6 rounded-full transition-colors relative",
                      isMultiShot ? "bg-emerald-500" : "bg-zinc-700"
                    )}
                  >
                    <span className={cn(
                      "absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform",
                      isMultiShot ? "translate-x-5" : "translate-x-0"
                    )} />
                  </button>
                </div>

                {isMultiShot && (
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-zinc-400">Number of Scenes</label>
                    <select
                      value={sceneCount}
                      onChange={(e) => setSceneCount(Number(e.target.value))}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                    >
                      {[2, 3, 4, 5, 6].map(num => (
                        <option key={num} value={num}>{num} Scenes</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        <button
          onClick={activeTab === "quick" ? handleGenerateQuick : handleGenerateJson}
          disabled={!image || (activeTab === "json" && scriptMode === "manual" && !dialogue) || isGenerating}
          className={cn(
            "w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2",
            (!image || (activeTab === "json" && scriptMode === "manual" && !dialogue) || isGenerating)
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20"
          )}
        >
          {isGenerating ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
          ) : (
            <><Sparkles className="w-4 h-4" /> Generate Prompts</>
          )}
        </button>
      </div>

      {/* Right Column - Results */}
      <div className="lg:col-span-8">
        <div className="h-full rounded-2xl bg-zinc-900/30 border border-zinc-800/50 p-6 min-h-[600px]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">
              {showHistory ? "Motion History" : "Generated Prompts"}
            </h2>
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white"
            >
              <History className="w-4 h-4" />
              {showHistory ? "Back to Current" : "View History"}
            </button>
          </div>

          {!showHistory && !quickResults && !jsonResults && !isGenerating && (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <Video className="w-8 h-8 opacity-50" />
              <p className="text-sm font-mono">Motion Prompts will appear here</p>
            </div>
          )}

          {showHistory && (
            <div className="space-y-4">
              {motionHistory.map((item, index) => (
                <div key={item.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                  <div className="text-xs font-mono text-zinc-500 mb-2">
                    {new Date(item.timestamp).toLocaleString()}
                  </div>
                  <div className="space-y-2">
                    {item.data.map((result: any, rIndex: number) => {
                      const text = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
                      return (
                        <div key={rIndex} className="bg-zinc-900 rounded-lg p-3 text-xs text-zinc-300 font-mono">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold">Item {rIndex + 1}</span>
                            <button onClick={() => handleCopy(text, index * 100 + rIndex)} className="text-emerald-500 hover:text-emerald-400">
                              {copiedIndex === index * 100 + rIndex ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                          <div className="line-clamp-3">{text}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!showHistory && isGenerating && (
            <div className="h-full flex flex-col items-center justify-center space-y-8">
              <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
              <div className="text-center space-y-2">
                <p className="text-sm font-medium text-zinc-300">Directing the scene...</p>
                <p className="text-xs text-zinc-500">Crafting perfect motion prompts</p>
              </div>
            </div>
          )}

          {!showHistory && quickResults && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-zinc-100 flex items-center gap-2 mb-6">
                <Zap className="w-5 h-5 text-emerald-400" />
                Quick Motion Prompts
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {quickResults.map((prompt, index) => (
                  <div key={index} className="bg-zinc-950/50 p-5 rounded-xl border border-zinc-800/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">Option {index + 1}</span>
                      <button
                        onClick={() => handleCopy(prompt, index)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs transition-colors"
                      >
                        {copiedIndex === index ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedIndex === index ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <textarea
                      value={prompt}
                      onChange={(e) => {
                        const newResults = [...quickResults];
                        newResults[index] = e.target.value;
                        setQuickResults(newResults);
                      }}
                      className="w-full bg-transparent text-sm text-zinc-300 leading-relaxed resize-y focus:outline-none focus:ring-1 focus:ring-emerald-500/50 rounded p-2 min-h-[100px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {!showHistory && jsonResults && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-zinc-100 flex items-center gap-2 mb-6">
                <Code className="w-5 h-5 text-emerald-400" />
                JSON Motion Prompts
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {jsonResults.map((jsonObj, index) => {
                  const jsonString = typeof jsonObj === 'string' ? jsonObj : JSON.stringify(jsonObj, null, 2);
                  return (
                    <div key={index} className="bg-zinc-950/50 p-5 rounded-xl border border-zinc-800/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">
                          Scene {index + 1} of {jsonResults.length}
                        </span>
                        <button
                          onClick={() => handleCopy(jsonString, index)}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs transition-colors"
                        >
                          {copiedIndex === index ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          {copiedIndex === index ? "Copied!" : "Copy JSON"}
                        </button>
                      </div>
                      <textarea
                        value={jsonString}
                        onChange={(e) => {
                          const newResults = [...jsonResults];
                          newResults[index] = e.target.value;
                          setJsonResults(newResults);
                        }}
                        className="w-full bg-zinc-900 text-xs text-zinc-300 font-mono resize-y focus:outline-none focus:ring-1 focus:ring-emerald-500/50 rounded-lg p-4 border border-zinc-800 min-h-[300px]"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
