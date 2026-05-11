import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Camera, MapPin, Ratio, Copy, Check, Loader2, Aperture, HelpCircle, RefreshCw, Share2, ChevronDown, ChevronUp, History, Zap, Code, Edit2 } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { CAMERA_PRESETS, LOCATIONS, ASPECT_RATIOS } from "@/constants";
import { generatePrompts, type PromptVariant, generateQuickMotionPrompts, generateJsonMotionPrompts } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/context/AppContext";

export function PromptAffiliate() {
  const { 
    affiliateProductImage: productImage, 
    setAffiliateProductImage: setProductImage,
    affiliateReferenceImage: referenceImage,
    setAffiliateReferenceImage: setReferenceImage,
    affiliateResults: results,
    setAffiliateResults: setResults,
    promptHistory,
    addPromptHistory,
    addMotionHistory
  } = useAppContext();
  
  const [showHistory, setShowHistory] = useState(false);
  const [productName, setProductName] = useState("");
  const [selectedCamera, setSelectedCamera] = useState(CAMERA_PRESETS[0].id);
  const [isManualCamera, setIsManualCamera] = useState(false);
  const [manualCamera, setManualCamera] = useState("");
  
  const [selectedLocation, setSelectedLocation] = useState("Random");
  const [isManualLocation, setIsManualLocation] = useState(false);
  const [manualLocation, setManualLocation] = useState("");
  
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [popupCopiedIndex, setPopupCopiedIndex] = useState<number | null>(null);
  const [motionPopup, setMotionPopup] = useState<{ type: 'quick' | 'json', data: any, index: number } | null>(null);
  
  // Card UI States
  const [expandedPromptIndex, setExpandedPromptIndex] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  
  // JSON Motion Modal Settings
  const [jsonMotionSettingsModal, setJsonMotionSettingsModal] = useState<{ index: number, variantPrompt: string } | null>(null);
  const [jsonMotionMode, setJsonMotionMode] = useState<"auto" | "manual">("auto");
  const [jsonMotionScript, setJsonMotionScript] = useState("");
  const [jsonMotionScenes, setJsonMotionScenes] = useState<number>(3);
  
  // Motion Generation State
  const [isGeneratingMotion, setIsGeneratingMotion] = useState<{ index: number, type: 'quick' | 'json' } | null>(null);
  const [motionResults, setMotionResults] = useState<Record<number, { quick?: any, json?: any }>>({});

  const handleGenerateMotion = async (index: number, type: 'quick' | 'json', promptText: string, force = false, extraSettings?: any) => {
    // Check if result already exists and we are not forcing a re-generate
    if (!force && motionResults[index]?.[type] && !extraSettings) {
      setMotionPopup({ type, data: motionResults[index][type], index });
      return;
    }

    if (type === 'json' && !extraSettings) {
      setJsonMotionSettingsModal({ index, variantPrompt: promptText });
      return;
    }

    setIsGeneratingMotion({ index, type });
    try {
      let output;
      if (type === 'quick') {
        output = await generateQuickMotionPrompts({
          image: productImage!,
          duration: "5s",
          action: promptText,
        });
        output = output.slice(0, 1); // Limit to 1
      } else {
        output = await generateJsonMotionPrompts({
          image: productImage!,
          action: promptText,
          dialogue: extraSettings.scriptMode === 'manual' ? extraSettings.script : '',
          scriptMode: extraSettings.scriptMode,
          sceneCount: extraSettings.sceneCount,
        });
      }
      
      // Store in results cache
      setMotionResults(prev => ({
        ...prev,
        [index]: {
          ...prev[index],
          [type]: output
        }
      }));

      addMotionHistory(output);
      setMotionPopup({ type, data: output, index });
      setJsonMotionSettingsModal(null);
    } catch (error) {
      console.error(error);
      alert("Failed to generate motion prompts.");
    } finally {
      setIsGeneratingMotion(null);
    }
  };

  const handleGenerate = async () => {
    if (!productImage) return;

    setIsGenerating(true);
    setResults(null);
    setExpandedPromptIndex(null);
    setEditingIndex(null);

    try {
      let finalCamera = "";
      if (isManualCamera) {
        finalCamera = manualCamera || "Standard Camera";
      } else {
        const cameraPreset = CAMERA_PRESETS.find((c) => c.id === selectedCamera);
        finalCamera = cameraPreset ? `${cameraPreset.name} (${cameraPreset.details})` : selectedCamera;
      }

      let finalLocation = isManualLocation 
        ? (manualLocation || "Studio") 
        : (selectedLocation === "Random" ? "Random diverse locations for each variant" : selectedLocation);
      
      const variants = await generatePrompts({
        productImage,
        referenceImage,
        productName,
        camera: finalCamera,
        location: finalLocation,
        aspectRatio: selectedAspectRatio,
      });
      setResults(variants);
      addPromptHistory(variants);
    } catch (error) {
      console.error(error);
      alert("Failed to generate prompts. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
    alert("Prompt copied to clipboard!");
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
      alert("Prompt copied to clipboard!");
    }
  };

  const handleRegenerateSingle = (index: number) => {
    alert("Single prompt regeneration will be available in the next update!");
  };

  const saveEdit = (index: number) => {
    if (!results) return;
    const newResults = [...results];
    newResults[index].prompt = editValue;
    setResults(newResults);
    setEditingIndex(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Panel: Controls */}
      <div className="lg:col-span-4 space-y-8">
        {/* Upload Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Input Source
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <ImageUpload
              label="Product (Req)"
              image={productImage}
              onImageChange={setProductImage}
            />
            
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                  Model (Opt)
                </span>
                <div className="group relative">
                  <HelpCircle className="w-3.5 h-3.5 text-zinc-600 cursor-help" />
                  <div className="absolute right-0 bottom-full mb-2 w-48 p-2 bg-zinc-800 text-xs text-zinc-300 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    Upload a photo of a person to replicate their ethnicity, hair, and body type.
                  </div>
                </div>
              </div>
              <ImageUpload
                label=""
                image={referenceImage}
                onImageChange={setReferenceImage}
                className="mt-0"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <label className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              Product Name / Type (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g., 'Hydrating Face Serum'"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
            />
          </div>
        </section>

        {/* Settings Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Configuration
          </div>

          {/* Camera Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <Camera className="w-4 h-4 text-zinc-500" />
                Camera Preset
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 font-mono">Manual</span>
                <button
                  onClick={() => setIsManualCamera(!isManualCamera)}
                  className={cn(
                    "relative inline-flex h-4 w-8 items-center rounded-full transition-colors",
                    isManualCamera ? "bg-emerald-500" : "bg-zinc-700"
                  )}
                >
                  <span className={cn("inline-block h-3 w-3 transform rounded-full bg-white transition-transform", isManualCamera ? "translate-x-4" : "translate-x-1")} />
                </button>
              </div>
            </div>
            
            {isManualCamera ? (
              <input
                type="text"
                placeholder="e.g., 35mm lens, f/1.8, Kodak Portra 400..."
                value={manualCamera}
                onChange={(e) => setManualCamera(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
              />
            ) : (
              <>
                <select
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                >
                  {CAMERA_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-zinc-500 px-1">
                  {CAMERA_PRESETS.find((c) => c.id === selectedCamera)?.details}
                </p>
              </>
            )}
          </div>

          {/* Location Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-zinc-500" />
                Location & Vibe
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 font-mono">Manual</span>
                <button
                  onClick={() => setIsManualLocation(!isManualLocation)}
                  className={cn(
                    "relative inline-flex h-4 w-8 items-center rounded-full transition-colors",
                    isManualLocation ? "bg-emerald-500" : "bg-zinc-700"
                  )}
                >
                  <span className={cn("inline-block h-3 w-3 transform rounded-full bg-white transition-transform", isManualLocation ? "translate-x-4" : "translate-x-1")} />
                </button>
              </div>
            </div>

            {isManualLocation ? (
              <textarea
                placeholder="Describe background, location, pose, lighting, or vibe..."
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[80px] focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all resize-y"
              />
            ) : (
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
              >
                <option value="Random">🎲 Random (Let AI Decide)</option>
                {Object.entries(LOCATIONS).map(([category, places]) => (
                  <optgroup key={category} label={category}>
                    {places.map((place) => (
                      <option key={place} value={place}>
                        {place}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </div>

          {/* Aspect Ratio */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Ratio className="w-4 h-4 text-zinc-500" />
              Aspect Ratio
            </label>
            <select
              value={selectedAspectRatio}
              onChange={(e) => setSelectedAspectRatio(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
            >
              {ASPECT_RATIOS.map((ratio) => (
                <option key={ratio} value={ratio}>{ratio}</option>
              ))}
            </select>
          </div>
        </section>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!productImage || isGenerating}
          className={cn(
            "w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2",
            !productImage || isGenerating
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20"
          )}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing & Generating...
            </>
          ) : (
            <>
              <Aperture className="w-4 h-4" />
              Generate Prompts
            </>
          )}
        </button>
      </div>

      {/* Right Panel: Results */}
      <div className="lg:col-span-8">
        <div className="h-full rounded-2xl bg-zinc-900/30 border border-zinc-800/50 p-6 min-h-[600px]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">
              {showHistory ? "Prompt History" : "Generated Variants"}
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
                <Sparkles className="w-8 h-8 opacity-50" />
              </div>
              <p className="text-sm font-mono">Ready to generate prompts</p>
            </div>
          )}

          {showHistory && (
            <div className="space-y-4">
              {promptHistory.map((item, index) => (
                <div key={item.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                  <div className="text-xs font-mono text-zinc-500 mb-2 flex justify-between">
                    <span>{new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {item.data.map((variant, vIndex) => (
                      <div key={vIndex} className="bg-zinc-900 rounded-lg p-3 text-xs text-zinc-300 relative group">
                        <div className="font-bold mb-1">{variant.title}</div>
                        <div className="line-clamp-3 mb-2">{variant.prompt}</div>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(variant.prompt);
                            alert("Prompt copied!");
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                          title="Copy Prompt"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <div className="flex gap-2 mt-2">
                          <button 
                            onClick={() => handleGenerateMotion(index, 'quick', variant.prompt)}
                            className="flex items-center gap-1 text-[10px] bg-zinc-800 hover:bg-emerald-900 px-2 py-1 rounded text-zinc-400 hover:text-emerald-400"
                          >
                            {isGeneratingMotion?.index === index && isGeneratingMotion?.type === 'quick' ? <Loader2 className="w-5 h-5 animate-spin text-emerald-500" /> : <Zap className="w-5 h-5 text-emerald-500" />}
                            Quick Motion
                          </button>
                          <button 
                            onClick={() => handleGenerateMotion(index, 'json', variant.prompt)}
                            className="flex items-center gap-1 text-[10px] bg-zinc-800 hover:bg-emerald-900 px-2 py-1 rounded text-zinc-400 hover:text-emerald-400"
                          >
                            {isGeneratingMotion?.index === index && isGeneratingMotion?.type === 'json' ? <Loader2 className="w-5 h-5 animate-spin text-emerald-500" /> : <Code className="w-5 h-5 text-emerald-500" />}
                            JSON Motion
                          </button>
                        </div>
                        {/* Motion Results removed */}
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
                 <p className="text-zinc-300 font-medium">Analyzing Visuals...</p>
                 <p className="text-zinc-500 text-xs font-mono">Processing textures, lighting, and composition</p>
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
                      <span className="text-[10px] font-mono border border-zinc-800 rounded px-1.5 py-0.5 text-zinc-500 shrink-0">
                        {selectedAspectRatio}
                      </span>
                    </div>

                    {/* Description Focus */}
                    <p className="text-sm text-zinc-400 italic mb-4 flex-grow">
                      "{variant.description}"
                    </p>

                    {/* Minimized Prompt */}
                    <div className="bg-zinc-900/50 rounded-lg border border-zinc-800/50 overflow-hidden mb-4">
                      <button 
                        onClick={() => setExpandedPromptIndex(expandedPromptIndex === index ? null : index)}
                        className="w-full flex items-center justify-between p-2 text-[10px] font-mono text-zinc-500 hover:bg-zinc-800/50 transition-colors"
                      >
                        <span className="uppercase tracking-wider">Prompt Text</span>
                        {expandedPromptIndex === index ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                      
                      <AnimatePresence>
                        {expandedPromptIndex === index && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-zinc-800/50"
                          >
                            <div className="p-2">
                              {editingIndex === index ? (
                                <div className="space-y-2">
                                  <textarea
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-xs font-mono text-zinc-300 min-h-[80px] focus:outline-none focus:border-emerald-500"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button onClick={() => setEditingIndex(null)} className="text-xs text-zinc-500 hover:text-zinc-300">Cancel</button>
                                    <button onClick={() => saveEdit(index)} className="text-xs text-emerald-500 hover:text-emerald-400 font-medium">Save</button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-xs text-zinc-400 font-mono leading-relaxed">
                                  {variant.prompt}
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    {/* Action Bar */}
                    <div className="flex items-center justify-between flex-wrap pt-3 border-t border-zinc-800/50 mt-auto gap-2">
                      <div className="text-[10px] font-mono text-zinc-600 truncate max-w-[120px]">
                        {isManualCamera ? "Manual Camera" : CAMERA_PRESETS.find(c => c.id === selectedCamera)?.name?.split('(')[0].trim()}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleGenerateMotion(index, 'quick', variant.prompt)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-emerald-400 transition-colors"
                          title="Quick Motion"
                        >
                          {isGeneratingMotion?.index === index && isGeneratingMotion?.type === 'quick' ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" /> : <Zap className="w-3.5 h-3.5 text-emerald-500" />}
                        </button>
                        <button
                          onClick={() => handleGenerateMotion(index, 'json', variant.prompt)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-emerald-400 transition-colors"
                          title="JSON Motion"
                        >
                          {isGeneratingMotion?.index === index && isGeneratingMotion?.type === 'json' ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" /> : <Code className="w-3.5 h-3.5 text-emerald-500" />}
                        </button>
                        <button
                          onClick={() => {
                            setEditingIndex(index);
                            setEditValue(variant.prompt);
                            setExpandedPromptIndex(index);
                          }}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                          title="Edit Prompt"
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
                          onClick={() => handleShare(variant.prompt)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
                          title="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => copyToClipboard(variant.prompt, index)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-white transition-colors"
                          title="Copy Prompt"
                        >
                          {copiedIndex === index ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      {/* Motion Results removed */}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
        {/* Motion Popup */}
        {motionPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white capitalize">{motionPopup.type} Motion Results</h3>
                <div className="flex gap-2">
                  <button onClick={() => setMotionPopup(null)} className="text-xs font-mono text-zinc-400 hover:text-white px-3 py-1.5 rounded-md bg-zinc-800">Minimize</button>
                  <button 
                    onClick={() => handleGenerateMotion(motionPopup.index, motionPopup.type, results![motionPopup.index].prompt, true)} 
                    className="text-xs font-mono text-emerald-400 hover:text-emerald-300 px-3 py-1.5 rounded-md bg-emerald-900/20"
                  >
                    {isGeneratingMotion ? 'Generating...' : 'Re-generate'}
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {Array.isArray(motionPopup.data) && motionPopup.data.map((item: any, i: number) => (
                  <div key={i} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex items-start justify-between gap-4">
                    <div className="text-sm font-mono text-zinc-300 overflow-x-auto whitespace-pre-wrap">
                      {typeof item === 'string' ? item : JSON.stringify(item, null, 2)}
                    </div>
                    <button 
                      onClick={() => {
                        const text = typeof item === 'string' ? item : JSON.stringify(item, null, 2);
                        navigator.clipboard.writeText(text);
                        setPopupCopiedIndex(i);
                        setTimeout(() => setPopupCopiedIndex(null), 2000);
                        alert("Prompt copied to clipboard!");
                      }}
                      className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-white shrink-0 flex items-center gap-1"
                      title="Copy"
                    >
                      {popupCopiedIndex === i ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-500" />
                          <span className="text-[10px] text-emerald-500 font-mono">Copied!</span>
                        </>
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* JSON Motion Settings Modal */}
        {jsonMotionSettingsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-bold text-white">JSON Motion Settings</h3>
                <button 
                  onClick={() => setJsonMotionSettingsModal(null)} 
                  disabled={isGeneratingMotion !== null}
                  className="text-xs text-zinc-400 hover:text-white px-2 py-1 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-2">Script Generation Mode</label>
                  <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800/50">
                    <button
                      onClick={() => setJsonMotionMode("auto")}
                      className={cn(
                        "flex-1 text-xs font-mono py-2 rounded-md transition-all",
                        jsonMotionMode === "auto" ? "bg-emerald-500/20 text-emerald-400 font-medium" : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      AI Auto Script
                    </button>
                    <button
                      onClick={() => setJsonMotionMode("manual")}
                      className={cn(
                        "flex-1 text-xs font-mono py-2 rounded-md transition-all",
                        jsonMotionMode === "manual" ? "bg-emerald-500/20 text-emerald-400 font-medium" : "text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      Manual Script
                    </button>
                  </div>
                </div>

                {jsonMotionMode === "manual" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
                    <label className="block text-xs font-mono text-zinc-400">Your Base Script</label>
                    <textarea
                      value={jsonMotionScript}
                      onChange={(e) => setJsonMotionScript(e.target.value)}
                      placeholder="Masukkan skrip yang ingin diucapkan..."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-300 min-h-[100px] focus:outline-none focus:border-emerald-500/50"
                    />
                    <p className="text-[10px] text-zinc-500">
                      Skrip ini akan dibagi secara otomatis ke dalam jumlah scene yang Anda pilih di bawah.
                    </p>
                  </motion.div>
                )}

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-2">Number of Prompts / Scenes</label>
                  <select
                    value={jsonMotionScenes}
                    onChange={(e) => setJsonMotionScenes(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500/50"
                  >
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Scene' : 'Scenes'}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800/50">
                <button
                  onClick={() => handleGenerateMotion(
                    jsonMotionSettingsModal.index, 
                    'json', 
                    jsonMotionSettingsModal.variantPrompt, 
                    true, 
                    { scriptMode: jsonMotionMode, script: jsonMotionScript, sceneCount: jsonMotionScenes }
                  )}
                  disabled={(jsonMotionMode === 'manual' && !jsonMotionScript.trim()) || isGeneratingMotion !== null}
                  className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-black text-sm font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingMotion?.type === 'json' ? (
                    <>
                      Generating...
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </>
                  ) : (
                    <>
                      Generate JSON Prompts
                      <Code className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
