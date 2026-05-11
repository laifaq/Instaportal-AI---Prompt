import { useState } from "react";
import { Sparkles, Loader2, Aperture, Copy, Check, Share2, Edit2, ChevronDown, ChevronUp, RefreshCw, Focus } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { CAMERA_PRESETS, LOCATIONS, ASPECT_RATIOS } from "@/constants";
import { generateProductFocusPrompts, type PromptVariant } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";

const SHOT_TYPES = [
  "Random",
  "POV Hand-held (Dipegang tangan)",
  "Flat Lay (Tampak atas)",
  "Eye Level (Sejajar mata)",
  "Macro Close-up (Sangat dekat)",
  "Dynamic Angle (Sudut dinamis)",
  "Low Angle (Sudut bawah)",
  "High Angle (Sudut atas)"
];

export function ProductFocus() {
  const [productImage, setProductImage] = useState<string | null>(null);
  const [productName, setProductName] = useState("");
  const [selectedCamera, setSelectedCamera] = useState(CAMERA_PRESETS[0].id);
  const [selectedLocation, setSelectedLocation] = useState("Random");
  const [selectedShotType, setSelectedShotType] = useState(SHOT_TYPES[0]);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<PromptVariant[] | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedPromptIndex, setExpandedPromptIndex] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const handleGenerate = async () => {
    if (!productImage) return;
    setIsGenerating(true);
    setResults(null);
    try {
      const cameraPreset = CAMERA_PRESETS.find((c) => c.id === selectedCamera);
      const cameraString = cameraPreset ? `${cameraPreset.name} (${cameraPreset.details})` : selectedCamera;
      const variants = await generateProductFocusPrompts({
        productImage,
        productName,
        camera: cameraString,
        location: selectedLocation === "Random" ? "Random diverse product-focused locations" : selectedLocation,
        shotType: selectedShotType === "Random" ? "Random diverse shot types" : selectedShotType,
        aspectRatio: selectedAspectRatio,
      });
      setResults(variants);
    } catch (error) {
      console.error(error);
      alert("Failed to generate prompts.");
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
      <div className="lg:col-span-4 space-y-8">
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Product Source
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ImageUpload label="Product (Req)" image={productImage} onImageChange={setProductImage} />
          </div>
          <input
            type="text"
            placeholder="Product Name / Type"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
          />
        </section>
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Configuration
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 flex items-center gap-2">
              <Aperture className="w-3.5 h-3.5" /> Camera Preset
            </label>
            <select
              value={selectedCamera}
              onChange={(e) => setSelectedCamera(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
            >
              {CAMERA_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" /> Location / Vibe
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
            >
              <option value="Random">🎲 Random</option>
              {Object.entries(LOCATIONS).map(([cat, places]) => (
                <optgroup key={cat} label={cat}>
                  {places.map((p) => <option key={p} value={p}>{p}</option>)}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 flex items-center gap-2">
              <Focus className="w-3.5 h-3.5" /> Shot Type / Pose
            </label>
            <select
              value={selectedShotType}
              onChange={(e) => setSelectedShotType(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
            >
              {SHOT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === "Random" ? "🎲 Random (Let AI Decide)" : type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Aspect Ratio</label>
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
        <button
          onClick={handleGenerate}
          disabled={!productImage || isGenerating}
          className={cn("w-full py-4 rounded-xl font-bold text-sm uppercase flex items-center justify-center gap-2", !productImage || isGenerating ? "bg-zinc-800 text-zinc-500" : "bg-emerald-500 text-black")}
        >
          {isGenerating ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : <><Aperture className="w-4 h-4" /> Generate Prompts</>}
        </button>
      </div>
      <div className="lg:col-span-8">
        <div className="h-full rounded-2xl bg-zinc-900/30 border border-zinc-800/50 p-6 min-h-[600px]">
          {!results && !isGenerating && (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <Sparkles className="w-8 h-8 opacity-50" />
              <p className="text-sm font-mono">Product Focus Prompts</p>
            </div>
          )}
          {isGenerating && (
            <div className="h-full flex flex-col items-center justify-center space-y-8">
              <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
            </div>
          )}
          {results && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {results.map((variant, index) => (
                <motion.div key={index} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col">
                  <h3 className="font-bold text-sm text-zinc-200 mb-2">{variant.title}</h3>
                  <p className="text-sm text-zinc-400 italic mb-4 flex-grow">"{variant.description}"</p>
                  <div className="bg-zinc-900/50 rounded-lg border border-zinc-800/50 overflow-hidden mb-4">
                    <button onClick={() => setExpandedPromptIndex(expandedPromptIndex === index ? null : index)} className="w-full flex items-center justify-between p-2 text-[10px] font-mono text-zinc-500">
                      <span>Prompt Text</span>
                      {expandedPromptIndex === index ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    <AnimatePresence>
                      {expandedPromptIndex === index && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="border-t border-zinc-800/50 p-2 text-xs text-zinc-400 font-mono">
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
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50 mt-auto">
                    <div className="text-[10px] font-mono text-zinc-600 truncate max-w-[120px]">
                      {selectedShotType === "Random" ? "Random Shot" : selectedShotType.split('(')[0].trim()}
                    </div>
                    <div className="flex items-center gap-1">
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
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
