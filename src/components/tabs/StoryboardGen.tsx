import { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Camera, MapPin, Copy, Check, Loader2, Frame, ChevronDown, ListVideo, HandMetal, Clapperboard, Mic, Aperture } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { generateStoryboardPrompts, generateStoryboardVideoPrompts } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/context/AppContext";
import { CAMERA_PRESETS } from "@/constants";

const STORYBOARD_STYLES = [
  { id: "ugc", label: "UGC Style (Natural/Amateur)" },
  { id: "tv_ad", label: "Iklan TV Profesional" },
  { id: "tiktok", label: "TikTok / Reels Trend" },
  { id: "review", label: "Review & Testimonial Jujur" },
];

const BACKGROUND_OPTIONS = [
  { id: "auto", label: "✨ Otomatis (Deteksi dari Gaya & Produk)" },
  { id: "manual", label: "✍️ Manual (Isi Sendiri)" },
  { id: "kitchen", label: "Aesthetic Kitchen" },
  { id: "living_room", label: "Minimalist Living Room" },
  { id: "studio", label: "Professional Studio Setup" },
  { id: "outdoor", label: "Outdoor / Alam" },
];

const SCENE_OPTIONS = [
  { id: 4, label: "4 Scenes (Pendek)" },
  { id: 6, label: "6 Scenes (Standar)" },
  { id: 12, label: "12 Scenes (Detail)" },
  { id: "manual", label: "Custom (Isi Sendiri)" },
];

export function StoryboardGen() {
  const { 
    affiliateProductImage: productImage, 
    setAffiliateProductImage: setProductImage,
    affiliateReferenceImage: referenceImage,
    setAffiliateReferenceImage: setReferenceImage,
  } = useAppContext();

  const [productName, setProductName] = useState("");
  
  const [selectedStyle, setSelectedStyle] = useState(STORYBOARD_STYLES[0].id);
  const [selectedBackground, setSelectedBackground] = useState(BACKGROUND_OPTIONS[0].id);
  const [manualBackground, setManualBackground] = useState("");
  const [selectedScenes, setSelectedScenes] = useState<number | string>(6);
  const [manualScenes, setManualScenes] = useState<number>(8);
  const [selectedCamera, setSelectedCamera] = useState("auto");
  const [isManualCamera, setIsManualCamera] = useState(false);
  const [manualCamera, setManualCamera] = useState("");
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<string | null>(null);
  
  const [isVideoPromptEnabled, setIsVideoPromptEnabled] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoResults, setVideoResults] = useState<string | null>(null);
  
  const [isScriptEnabled, setIsScriptEnabled] = useState(false);
  const [scriptMode, setScriptMode] = useState<"auto" | "manual">("auto");
  const [manualScript, setManualScript] = useState("");
  const [generatedScript, setGeneratedScript] = useState<string | null>(null);

  const [copiedVideoIndex, setCopiedVideoIndex] = useState<number | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleGenerate = async () => {
    if (!productImage) return;

    setIsGenerating(true);
    setResults(null);

    try {
      const styleLabel = STORYBOARD_STYLES.find(s => s.id === selectedStyle)?.label || selectedStyle;
      const bgLabel = selectedBackground === "manual" 
        ? manualBackground 
        : selectedBackground === "auto" 
          ? "Otomatis" 
          : BACKGROUND_OPTIONS.find(b => b.id === selectedBackground)?.label || selectedBackground;
          
      const cameraLabel = isManualCamera
        ? manualCamera
        : selectedCamera === "auto"
          ? "Otomatis"
          : CAMERA_PRESETS.find(c => c.id === selectedCamera)?.name || selectedCamera;
          
      const sceneCount = selectedScenes === "manual" ? manualScenes : (selectedScenes as number);

      const generatedScenes = await generateStoryboardPrompts({
        productImage,
        referenceImage,
        style: styleLabel,
        background: bgLabel,
        camera: cameraLabel,
        sceneCount,
        productName,
      });
      
      setResults(generatedScenes);
      setVideoResults(null);
      setIsVideoPromptEnabled(false);
    } catch (error) {
      console.error(error);
      alert("Gagal membuat storyboard. Silakan coba lagi.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyAll = () => {
    if (!results) return;
    navigator.clipboard.writeText(results);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleGenerateVideoPrompts = async () => {
    if (!results) return;
    
    setIsGeneratingVideo(true);
    setVideoResults(null);
    setGeneratedScript(null);
    try {
      const styleLabel = STORYBOARD_STYLES.find(s => s.id === selectedStyle)?.label || selectedStyle;
      const sceneCount = selectedScenes === "manual" ? manualScenes : (selectedScenes as number);

      let textScript: string | null = null;
      if (isScriptEnabled) {
        textScript = await import("@/services/gemini").then(m => m.generateScript({
          storyboard: results,
          style: styleLabel,
          sceneCount,
          scriptMode,
          manualScript,
          productName,
        }));
        setGeneratedScript(textScript);
      }

      const generatedVideoPrompts = await generateStoryboardVideoPrompts({
        storyboard: results,
        includeScript: isScriptEnabled,
        sceneCount,
        exactScriptToSplit: textScript || undefined,
      });

      setVideoResults(generatedVideoPrompts);
    } catch (error) {
      console.error(error);
      alert("Gagal membuat prompt video storyboard. Silakan coba lagi.");
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const copyVideoToClipboard = () => {
    if (!videoResults) return;
    navigator.clipboard.writeText(videoResults);
    setCopiedVideoIndex(1);
    setTimeout(() => setCopiedVideoIndex(null), 2000);
  };
  
  const copyScriptToClipboard = () => {
    if (!generatedScript) return;
    navigator.clipboard.writeText(generatedScript);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 fade-in">
      {/* Header section identical to PromptAffiliate */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-2 flex items-center gap-2">
          <Clapperboard className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />
          Storyboard Generator
        </h2>
        <p className="text-zinc-400 text-sm">
          Buat urutan scene storyboard lengkap berdasarkan produk, gaya, dan jumlah scene.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <ImageUpload
                label="Product *"
                image={productImage}
                onImageChange={setProductImage}
              />
              <ImageUpload
                label="Model (Opt)"
                image={referenceImage}
                onImageChange={setReferenceImage}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Nama Produk (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Glad2Glow Moisturizer"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              />
            </div>
          </div>

          <div className="space-y-4 bg-zinc-900/50 p-4 sm:p-5 rounded-2xl border border-zinc-800/50">
            {/* Gaya Storyboard */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                <ListVideo className="w-4 h-4 text-emerald-500" />
                Gaya Storyboard
              </label>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {STORYBOARD_STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all relative overflow-hidden group",
                      selectedStyle === style.id
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                        : "bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900"
                    )}
                  >
                    <span className="text-sm font-medium relative z-10">{style.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Latar Belakang / Vibe */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-500" />
                Latar Belakang / Vibe
              </label>
              <div className="relative">
                <select
                  value={selectedBackground}
                  onChange={(e) => setSelectedBackground(e.target.value)}
                  className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  {BACKGROUND_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
              </div>
              
              {selectedBackground === "manual" && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="mt-3 overflow-hidden"
                >
                  <input
                    type="text"
                    value={manualBackground}
                    onChange={(e) => setManualBackground(e.target.value)}
                    placeholder="Contoh: Di pinggir jalan raya, malam hari, hujan..."
                    className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </motion.div>
              )}
            </div>

            {/* Jenis Lensa / Kamera */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                <Aperture className="w-4 h-4 text-emerald-500" />
                Jenis Lensa / Kamera
              </label>
              <div className="relative">
                <select
                  value={isManualCamera ? "manual" : selectedCamera}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "manual") {
                      setIsManualCamera(true);
                      setSelectedCamera("manual");
                    } else {
                      setIsManualCamera(false);
                      setSelectedCamera(val);
                    }
                  }}
                  className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 appearance-none focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  <option value="auto">✨ Otomatis (Sesuai Gaya)</option>
                  {CAMERA_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name}
                    </option>
                  ))}
                  <option value="manual">✍️ Manual (Isi Sendiri)</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
              </div>
              
              {isManualCamera && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="mt-3 overflow-hidden"
                >
                  <input
                    type="text"
                    value={manualCamera}
                    onChange={(e) => setManualCamera(e.target.value)}
                    placeholder="Contoh: Lensa wide 16mm, efek distorsi..."
                    className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </motion.div>
              )}
            </div>

            {/* Jumlah Scene */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                <Frame className="w-4 h-4 text-emerald-500" />
                Jumlah Scene
              </label>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {SCENE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedScenes(opt.id)}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all relative overflow-hidden group",
                      selectedScenes === opt.id
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                        : "bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900"
                    )}
                  >
                    <span className="text-sm font-medium relative z-10">{opt.label}</span>
                  </button>
                ))}
              </div>
              {selectedScenes === "manual" && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="mt-3 overflow-hidden"
                >
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={manualScenes}
                    onChange={(e) => setManualScenes(parseInt(e.target.value) || 1)}
                    placeholder="Masukkan jumlah scene (1-24)"
                    className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </motion.div>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || isGeneratingVideo || !productImage}
              className="w-full mt-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-black font-semibold py-4 rounded-xl transition-all flex items-center justify-center gap-2 group"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Storyboard...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Generate Storyboard
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/50 p-4 sm:p-6">
            {!results && !isGenerating && (
              <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 flex items-center justify-center mb-4">
                  <ListVideo className="w-8 h-8 text-zinc-600" />
                </div>
                <h3 className="text-lg font-medium text-zinc-300 mb-2">Belum ada Storyboard</h3>
                <p className="text-zinc-500 text-sm">Upload gambar produk dan klik 'Generate Storyboard' untuk melihat hasil scene.</p>
              </div>
            )}

            {isGenerating && (
              <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-center p-8 space-y-4">
                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                <div className="space-y-2">
                  <h3 className="text-lg font-medium text-zinc-300">Merangkai Storyboard</h3>
                  <p className="text-sm text-zinc-500">Menganalisis gaya & produk...</p>
                </div>
              </div>
            )}

            {results && !isGenerating && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold px-1 text-lg">Image Storyboard Scenes</h3>
                  <button
                    onClick={copyAll}
                    className={cn(
                      "text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors",
                      copiedAll
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                    )}
                  >
                    {copiedAll ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy All
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                  <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-800/50 whitespace-pre-wrap text-sm text-zinc-300 font-mono">
                    {results}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Video Prompts Section - Shown only when Image Storyboard is ready */}
          {results && !isGenerating && (
            <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/50 p-4 sm:p-6">
              {!isVideoPromptEnabled ? (
                <div className="flex flex-col items-center justify-center p-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 flex items-center justify-center">
                    <ListVideo className="w-8 h-8 text-zinc-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-zinc-300 mb-1">Generate Video Prompts & Script</h3>
                    <p className="text-sm text-zinc-500 mb-4">Buat prompt Image-to-Video singkat dan skrip voice-over untuk setiap scene storyboard.</p>
                  </div>
                  
                  <button
                    onClick={() => setIsVideoPromptEnabled(true)}
                    className="bg-emerald-500 hover:bg-emerald-600 text-black font-medium py-2.5 px-6 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Lanjutkan ke Video Prompts
                  </button>
                </div>
              ) : (
                <div className="space-y-6 fade-in">
                  <div className="flex items-center justify-between pb-4 border-b border-zinc-800/50">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <ListVideo className="w-5 h-5 text-emerald-400" />
                      Video Prompts Configuration
                    </h3>
                  </div>

                  {/* Fitur Skrip untuk Video */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                        <Mic className="w-4 h-4 text-emerald-500" />
                        Sertakan Skrip / Voice-over
                      </label>
                      <button
                        onClick={() => setIsScriptEnabled(!isScriptEnabled)}
                        className={cn(
                          "w-11 h-6 rounded-full transition-colors relative focus:outline-none",
                          isScriptEnabled ? "bg-emerald-500" : "bg-zinc-700"
                        )}
                      >
                        <span
                          className={cn(
                            "block w-4 h-4 rounded-full bg-white absolute top-1 transition-all",
                            isScriptEnabled ? "left-6" : "left-1"
                          )}
                        />
                      </button>
                    </div>

                    {isScriptEnabled && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        className="space-y-3 overflow-hidden bg-zinc-950/50 p-4 rounded-xl border border-zinc-800/50"
                      >
                        <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800">
                          <button
                            onClick={() => setScriptMode("auto")}
                            className={cn(
                              "flex-1 text-sm font-medium py-1.5 rounded-md transition-colors",
                              scriptMode === "auto" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                            )}
                          >
                            Otomatis
                          </button>
                          <button
                            onClick={() => setScriptMode("manual")}
                            className={cn(
                              "flex-1 text-sm font-medium py-1.5 rounded-md transition-colors",
                              scriptMode === "manual" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                            )}
                          >
                            Isi Manual
                          </button>
                        </div>

                        {scriptMode === "auto" ? (
                          <p className="text-xs text-emerald-400/80 bg-emerald-500/10 p-2 rounded-lg">
                            AI akan membuat skrip voice-over/teks secara otomatis (Hook-Problem-Solusi-CTA) dengan gaya bahasa gaul/natural yang disesuaikan untuk tiap scene.
                          </p>
                        ) : (
                          <textarea
                            value={manualScript}
                            onChange={(e) => setManualScript(e.target.value)}
                            placeholder="Ketik ide script menyeluruh di sini, AI akan membaginya ke scene 1, 2, 3, dst..."
                            className="w-full h-20 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 resize-none focus:outline-none focus:border-emerald-500 transition-colors custom-scrollbar"
                          />
                        )}
                      </motion.div>
                    )}

                    <button
                      onClick={handleGenerateVideoPrompts}
                      disabled={isGeneratingVideo}
                      className="w-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-500 border border-emerald-500/30 font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      {isGeneratingVideo ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Membuat Prompts Video...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Generate Prompts & Skrip
                        </>
                      )}
                    </button>
                  </div>

                  {/* Video Results Area */}
                  {videoResults && (
                    <div className="pt-6 border-t border-zinc-800/50 space-y-4">
                      <h4 className="text-md font-semibold text-zinc-200">Video Prompts & Script Results</h4>
                      
                      {generatedScript && (
                        <div className="bg-emerald-950/30 rounded-xl p-4 border border-emerald-900/50 relative mb-6">
                          <div className="flex justify-between items-start mb-3">
                            <span className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                              <Mic className="w-4 h-4" />
                              Generated Voice-Over Script
                            </span>
                            <button
                              onClick={copyScriptToClipboard}
                              className={cn(
                                "p-2 rounded-md transition-colors",
                                copiedScript
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                              )}
                            >
                              {copiedScript ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </div>
                          <div className="bg-zinc-950/50 rounded-lg p-4 border border-zinc-800/80">
                            <p className="text-sm text-zinc-200 leading-relaxed font-medium">
                              "{generatedScript}"
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-800/50 relative">
                          <div className="flex justify-between items-start mb-4">
                            <span className="text-[10px] font-mono font-bold px-2 py-1 rounded bg-blue-500/20 text-blue-400">
                              VIDEO PROMPTS & SCRIPT
                            </span>
                            <button
                              onClick={copyVideoToClipboard}
                              className={cn(
                                "p-1.5 rounded-md transition-colors",
                                copiedVideoIndex !== null
                                  ? "bg-blue-500/20 text-blue-400"
                                  : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                              )}
                            >
                              {copiedVideoIndex !== null ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          
                          <div className="whitespace-pre-wrap text-sm text-zinc-300 font-mono">
                            {videoResults}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
