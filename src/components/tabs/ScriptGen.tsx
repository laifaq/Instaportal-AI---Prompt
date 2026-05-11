import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, FileText, Copy, Check, Loader2, RefreshCw, Edit2, Share2, ChevronDown, ChevronUp, AlertCircle, History } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { generateInstantScript, generateManualScript, generateRecreateScript, type ScriptVariant } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/context/AppContext";

const DURATIONS = ["10-15 detik", "15-30 detik", "30-50 detik", "Otomatis (AI Decide)", "Custom (Input Manual)"];
const SCRIPT_STYLES = ["Storytelling", "Hard Selling", "Educational/Tips", "Aesthetic/Vlog", "Humor/Comedy", "Review/Testimonial", "Custom (Input Manual)"];
const LANGUAGES = ["Indonesia", "English", "Malaysia", "Custom (Input Manual)"];

export function ScriptGen() {
  const { affiliateProductImage, affiliateReferenceImage, affiliateResults, scriptHistory, addScriptHistory } = useAppContext();
  
  const [activeMode, setActiveMode] = useState<"instant" | "manual" | "recreate">("instant");
  const [showHistory, setShowHistory] = useState(false);
  
  // Shared State
  const [duration, setDuration] = useState(DURATIONS[0]);
  const [customDuration, setCustomDuration] = useState("");
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [customLanguage, setCustomLanguage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<ScriptVariant[] | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  // Manual Mode State
  const [manualProductImage, setManualProductImage] = useState<string | null>(null);
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [scriptStyle, setScriptStyle] = useState(SCRIPT_STYLES[0]);
  const [customScriptStyle, setCustomScriptStyle] = useState("");
  
  // Re-create Mode State
  const [referenceScript, setReferenceScript] = useState("");

  // UI State
  const [expandedScripts, setExpandedScripts] = useState<number[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const toggleExpandScript = (index: number) => {
    setExpandedScripts(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setResults(null);
    setExpandedScripts([]);
    setEditingIndex(null);

    const finalDuration = duration === "Custom (Input Manual)" ? customDuration : duration;
    const finalStyle = scriptStyle === "Custom (Input Manual)" ? customScriptStyle : scriptStyle;
    const finalLanguage = language === "Custom (Input Manual)" ? customLanguage : language;

    try {
      let variants: ScriptVariant[] = [];
      
      if (activeMode === "instant") {
        if (!affiliateProductImage || !affiliateResults?.[0]?.prompt) {
          throw new Error("Missing Affiliate Data");
        }
        variants = await generateInstantScript({
          productImage: affiliateProductImage,
          referenceImage: affiliateReferenceImage,
          promptOutput: affiliateResults[0].prompt,
          scriptStyle: finalStyle,
          duration: finalDuration,
          language: finalLanguage
        });
      } else if (activeMode === "manual") {
        if (!manualProductImage) throw new Error("Missing Product Image");
        variants = await generateManualScript({
          productImage: manualProductImage,
          productName,
          productDescription,
          scriptStyle: finalStyle,
          duration: finalDuration,
          language: finalLanguage
        });
      } else if (activeMode === "recreate") {
        if (!referenceScript) throw new Error("Missing Reference Script");
        variants = await generateRecreateScript({
          referenceScript,
          productName,
          productDescription,
          duration: finalDuration,
          language: finalLanguage
        });
      }
      
      setResults(variants);
      addScriptHistory(variants);
    } catch (error) {
      console.error(error);
      alert("Failed to generate scripts. Please check your inputs and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleShare = async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      copyToClipboard(text, -1);
      alert("Script copied to clipboard!");
    }
  };

  const handleRegenerateSingle = (index: number) => {
    alert("Single script regeneration will be available in the next update!");
  };

  const saveEdit = (index: number) => {
    if (!results) return;
    const newResults = [...results];
    newResults[index].script = editValue;
    setResults(newResults);
    setEditingIndex(null);
  };

  const isInstantReady = affiliateProductImage && affiliateResults && affiliateResults.length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Panel: Controls */}
      <div className="lg:col-span-4 space-y-8">
        
        {/* Mode Selector */}
        <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
          <button
            onClick={() => setActiveMode("instant")}
            className={cn(
              "flex-1 py-2 text-xs font-medium rounded-lg transition-all",
              activeMode === "instant" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            Instant Script
          </button>
          <button
            onClick={() => setActiveMode("manual")}
            className={cn(
              "flex-1 py-2 text-xs font-medium rounded-lg transition-all",
              activeMode === "manual" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            Manual Script
          </button>
          <button
            onClick={() => setActiveMode("recreate")}
            className={cn(
              "flex-1 py-2 text-xs font-medium rounded-lg transition-all",
              activeMode === "recreate" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            Re-create
          </button>
        </div>

        {/* Input Sections based on Mode */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Input Source
          </div>

          {activeMode === "instant" && (
            <div className="space-y-4">
              {!isInstantReady ? (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div className="text-sm text-red-200">
                    <p className="font-bold mb-1">Data Not Found</p>
                    <p>You must first generate prompts in the "UGC Prompt" tab to use Instant Script.</p>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3">
                  <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-sm text-emerald-200">
                    <p className="font-bold mb-1">Ready to Generate</p>
                    <p>Using product image and generated prompts from the UGC Prompt tab.</p>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Script Style</label>
                <select value={scriptStyle} onChange={(e) => setScriptStyle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
                  {SCRIPT_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {scriptStyle === "Custom (Input Manual)" && (
                  <input
                    type="text"
                    placeholder="e.g., Gaya Gen-Z, Kasar Sarkas, Pantun"
                    value={customScriptStyle}
                    onChange={(e) => setCustomScriptStyle(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 mt-2 focus:outline-none focus:border-emerald-500/50"
                  />
                )}
              </div>
            </div>
          )}

          {activeMode === "manual" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <ImageUpload label="Product Image (Req)" image={manualProductImage} onImageChange={setManualProductImage} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Product / Brand Name</label>
                <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200" placeholder="e.g., Glow Serum" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Product Description</label>
                <textarea value={productDescription} onChange={(e) => setProductDescription(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[80px]" placeholder="Key benefits, ingredients, etc." />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Script Style</label>
                <select value={scriptStyle} onChange={(e) => setScriptStyle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
                  {SCRIPT_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {scriptStyle === "Custom (Input Manual)" && (
                  <input
                    type="text"
                    placeholder="e.g., Gaya Gen-Z, Kasar Sarkas, Pantun"
                    value={customScriptStyle}
                    onChange={(e) => setCustomScriptStyle(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 mt-2 focus:outline-none focus:border-emerald-500/50"
                  />
                )}
              </div>
            </div>
          )}

          {activeMode === "recreate" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Reference Script (To Clone)</label>
                <textarea value={referenceScript} onChange={(e) => setReferenceScript(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[120px]" placeholder="Paste the script you want to clone here..." />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">New Product / Brand Name</label>
                <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200" placeholder="e.g., Glow Serum" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">New Product Description</label>
                <textarea value={productDescription} onChange={(e) => setProductDescription(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[80px]" placeholder="Key benefits, ingredients, etc." />
              </div>
            </div>
          )}

          {/* Duration & Language Settings (Common) */}
          <div className="space-y-4 pt-4 border-t border-zinc-800/50">
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-400">Script Language</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              {language === "Custom (Input Manual)" && (
                <input
                  type="text"
                  placeholder="e.g., Bahasa Jawa, Sunda, Japanese, German"
                  value={customLanguage}
                  onChange={(e) => setCustomLanguage(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 mt-2 focus:outline-none focus:border-emerald-500/50"
                />
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-400">Script Duration</label>
              <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
                {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {duration === "Custom (Input Manual)" && (
                <input
                  type="text"
                  placeholder="e.g., 60 seconds, under 1 minute"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 mt-2 focus:outline-none focus:border-emerald-500/50"
                />
              )}
            </div>
          </div>
        </section>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || (activeMode === "instant" && !isInstantReady) || (activeMode === "manual" && !manualProductImage) || (activeMode === "recreate" && !referenceScript)}
          className={cn(
            "w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2",
            isGenerating || (activeMode === "instant" && !isInstantReady) || (activeMode === "manual" && !manualProductImage) || (activeMode === "recreate" && !referenceScript)
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20"
          )}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating Scripts...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              Generate Scripts
            </>
          )}
        </button>
      </div>

      {/* Right Panel: Results */}
      <div className="lg:col-span-8">
        <div className="h-full rounded-2xl bg-zinc-900/30 border border-zinc-800/50 p-6 min-h-[600px]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">
              {showHistory ? "Script History" : "Generated Scripts"}
            </h2>
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white"
            >
              <History className="w-4 h-4" />
              {showHistory ? "Back to Current" : "View History"}
            </button>
          </div>

          {!showHistory && !results && !isGenerating && (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 flex items-center justify-center">
                <FileText className="w-8 h-8 opacity-50" />
              </div>
              <p className="text-sm font-mono">Ready to generate UGC scripts</p>
            </div>
          )}

          {showHistory && (
            <div className="space-y-4">
              {scriptHistory.map((item, index) => (
                <div key={item.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                  <div className="text-xs font-mono text-zinc-500 mb-2 flex justify-between">
                    <span>{new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {item.data.map((variant, vIndex) => (
                      <div key={vIndex} className="bg-zinc-900 rounded-lg p-3 text-xs text-zinc-300 relative group">
                        <div className="font-bold mb-1">{variant.title}</div>
                        <div className="line-clamp-3 mb-2">{variant.script}</div>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(variant.script);
                            alert("Script copied!");
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                          title="Copy Script"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!showHistory && isGenerating && (
            <div className="h-full flex flex-col items-center justify-center space-y-8">
               <div className="relative">
                 <div className="w-16 h-16 rounded-full border-4 border-zinc-800 border-t-emerald-500 animate-spin" />
                 <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                 </div>
               </div>
               <div className="text-center space-y-2">
                 <p className="text-zinc-300 font-medium">Writing Scripts...</p>
                 <p className="text-zinc-500 text-xs font-mono">Crafting hooks, problems, and solutions</p>
               </div>
            </div>
          )}

          {!showHistory && results && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {results.map((variant, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    key={index}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3 gap-2">
                      <h3 className="font-bold text-sm text-zinc-200 line-clamp-2 leading-tight">{variant.title}</h3>
                    </div>

                    <div className="bg-zinc-900/50 rounded-lg border border-zinc-800/50 overflow-hidden mb-4 flex-grow">
                      <div className="p-3">
                        {editingIndex === index ? (
                          <div className="space-y-2">
                            <textarea
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-xs font-mono text-zinc-300 min-h-[150px] focus:outline-none focus:border-emerald-500"
                            />
                            <div className="flex justify-end gap-2">
                              <button onClick={() => setEditingIndex(null)} className="text-xs text-zinc-500 hover:text-zinc-300">Cancel</button>
                              <button onClick={() => saveEdit(index)} className="text-xs text-emerald-500 hover:text-emerald-400 font-medium">Save</button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-zinc-300 font-sans leading-relaxed whitespace-pre-wrap">
                            {variant.script.length > 200 && !expandedScripts.includes(index) ? (
                              <>
                                {variant.script.substring(0, 200)}...
                                <button 
                                  onClick={() => toggleExpandScript(index)}
                                  className="text-emerald-500 hover:text-emerald-400 font-medium ml-1"
                                >
                                  Read more
                                </button>
                              </>
                            ) : (
                              <>
                                {variant.script}
                                {variant.script.length > 200 && (
                                  <button 
                                    onClick={() => toggleExpandScript(index)}
                                    className="text-emerald-500 hover:text-emerald-400 font-medium ml-1 block mt-2"
                                  >
                                    Show less
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-end pt-3 border-t border-zinc-800/50 mt-auto">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingIndex(index);
                            setEditValue(variant.script);
                            if (!expandedScripts.includes(index)) {
                              toggleExpandScript(index);
                            }
                          }}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                          title="Edit Script"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleRegenerateSingle(index)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                          title="Re-generate"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleShare(variant.script)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                          title="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => copyToClipboard(variant.script, index)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-white transition-colors"
                          title="Copy Script"
                        >
                          {copiedIndex === index ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
