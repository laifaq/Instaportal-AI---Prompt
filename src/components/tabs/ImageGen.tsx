import { useState } from "react";
import { Loader2, Download, Settings2, Key, Box, Eye, EyeOff, ExternalLink, Layers, Image as ImageIcon, Frame } from "lucide-react";
import { generateImage } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { ImageUpload } from "@/components/ImageUpload";

const ASPECT_RATIOS = ["1:1", "3:4", "4:3", "9:16", "16:9"];

export function ImageGen() {
  const [prompt, setPrompt] = useState("");
  const [inputImage, setInputImage] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<{ id: string; prompt: string; ratio: string; url: string }[]>([]);

  const handleGenerate = async () => {
    if (!prompt || !apiKey) {
      if (!apiKey) alert("Please enter your Gemini API Key.");
      return;
    }
    setIsGenerating(true);
    setImageUrl(null);
    try {
      const base64Image = await generateImage({
        prompt,
        aspectRatio,
        image: inputImage,
        apiKey,
      });

      setImageUrl(base64Image);
      
      const newHistoryItem = { id: Date.now().toString(), prompt, ratio: aspectRatio, url: base64Image };
      setHistory(prev => [newHistoryItem, ...prev]);
    } catch (error) {
      console.error(error);
      alert("Failed to generate image. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* LEFT PANEL */}
      <div className="lg:col-span-4 bg-[#0a0a0c] border-r border-[#1a1a20] p-6 lg:-ml-6 lg:-my-8 space-y-8 min-h-screen">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#141419] border border-[#22222a] flex items-center justify-center">
            <Settings2 className="w-5 h-5 text-[#8b5cf6]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">Image Settings</h2>
            <p className="text-xs text-zinc-500">Powered by Gemini</p>
          </div>
        </div>

        {/* API Key Card */}
        <div className="bg-[#141419] border border-[#22222a] rounded-xl p-4 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#8b5cf6]/10 border border-[#8b5cf6]/30 flex items-center justify-center shrink-0">
              <Key className="w-4 h-4 text-[#8b5cf6]" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Gemini API</h3>
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-xs text-[#8b5cf6] hover:underline flex items-center gap-1"
                >
                  Get Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-zinc-500 mb-3 mt-0.5">Use your Gemini API key</p>
              
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter API Key..."
                    className="w-full bg-[#0a0a0c] border border-[#22222a] rounded-md px-3 py-1.5 text-xs text-emerald-500 tracking-widest focus:outline-none focus:border-[#8b5cf6]/50"
                  />
                </div>
                <button 
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="p-1.5 rounded-md bg-[#0a0a0c] border border-[#22222a] text-zinc-400 hover:text-white"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Parameters */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Frame className="w-4 h-4 text-[#8b5cf6]" />
              <label className="text-sm font-bold text-white">Aspect Ratio</label>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="flex-1 bg-[#141419] border border-[#22222a] rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-[#8b5cf6]/50"
              >
                {ASPECT_RATIOS.map((ratio) => (
                  <option key={ratio} value={ratio}>{ratio}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-zinc-400" />
              <label className="text-sm font-bold text-white">Model</label>
            </div>
            <select
              disabled
              className="w-full bg-[#141419] border border-[#22222a] rounded-lg px-3 py-2.5 text-sm text-zinc-400 opacity-80 cursor-not-allowed"
            >
              <option>Gemini 3.1 Flash Image</option>
            </select>
          </div>
        </div>

        {/* Generate Acton */}
        <div className="mt-8 pt-8 border-t border-[#22222a] space-y-4 pb-12 lg:pb-0">
          <div className="bg-[#141419] border border-[#22222a] rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-400">
              <Layers className="w-4 h-4" />
              Cost: 1 req
            </div>
            <span className="text-xs text-[#8b5cf6] font-mono">Status: Ready</span>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={!prompt || isGenerating}
            className={cn(
               "w-full py-4 rounded-xl font-bold text-sm uppercase flex items-center justify-center gap-2 transition-all",
               !prompt || isGenerating 
                 ? "bg-[#8b5cf6] opacity-50 cursor-not-allowed text-black" 
                 : "bg-[#8b5cf6] hover:bg-[#7c3aed] text-[#2e1065] shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(139,92,246,0.5)]"
            )}
          >
            {isGenerating ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><ImageIcon className="w-5 h-5" /> Generate Image</>}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL - Main Content Area */}
      <div className="lg:col-span-8 space-y-6 pt-4">
        
        {/* INPUT AREA */}
        <section className="bg-[#141419] border border-[#22222a] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#8b5cf6] font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-[#8b5cf6]" />
            Generation Inputs
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-1">
              <ImageUpload
                label="Reference Image (Optional)"
                image={inputImage}
                onImageChange={setInputImage}
                className="w-full"
              />
            </div>
            <div className="md:col-span-3">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the image you want to generate... (or how it should alter the reference image)"
                className="w-full h-full bg-[#0a0a0c] border border-[#22222a] rounded-xl px-4 py-3 text-sm text-zinc-200 min-h-[120px] focus:outline-none focus:border-[#8b5cf6]/50 resize-y"
              />
            </div>
          </div>
        </section>

        {/* OUTPUT AREA */}
        <div className="bg-[#141419] border border-[#22222a] rounded-2xl p-6 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#8b5cf6]/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 w-full flex flex-col items-center justify-center">
            {!imageUrl && !isGenerating && (
              <div className="flex flex-col items-center justify-center text-zinc-500 space-y-4">
                <ImageIcon className="w-10 h-10 opacity-30" />
                <p className="text-sm font-mono tracking-wide px-8 text-center">Ready to generate. Configure your settings and enter a prompt above.</p>
              </div>
            )}
            {isGenerating && (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-[#8b5cf6] animate-spin" />
                <p className="text-xs font-mono text-[#8b5cf6] animate-pulse">Generating Image...</p>
              </div>
            )}
            {imageUrl && (
              <div className="w-full max-w-2xl space-y-6 bg-[#0a0a0c] p-4 rounded-2xl border border-[#22222a] shadow-xl">
                <div className="flex items-center justify-between px-2">
                  <h3 className="font-bold text-zinc-200">Generated Result</h3>
                  <span className="text-xs px-2 py-1 bg-[#8b5cf6]/10 text-[#8b5cf6] border border-[#8b5cf6]/20 rounded-md font-mono">{aspectRatio}</span>
                </div>
                
                <div className="relative w-full flex justify-center bg-zinc-950/50 rounded-xl overflow-hidden border border-[#22222a]">
                  <img src={imageUrl} alt="Generated" className="max-h-[600px] object-contain" />
                </div>
                
                <div className="flex justify-end pt-2 border-t border-[#22222a] px-2">
                  <a href={imageUrl} download="generated_image.jpg" className="flex items-center gap-2 px-4 py-2 bg-[#8b5cf6] hover:bg-[#7c3aed] rounded-lg text-sm font-semibold text-[#2e1065] transition-colors shadow-lg">
                    <Download className="w-4 h-4" /> Download Image
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {history.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-zinc-400 font-mono text-xs uppercase tracking-wider">History</h3>
              <span className="text-xs text-zinc-600">{history.length} items</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((item) => (
                <div key={item.id} className="bg-[#141419] border border-[#22222a] rounded-lg p-3 flex items-start gap-4 hover:border-[#33333e] transition-colors">
                  <img src={item.url} alt="" className="w-20 h-20 object-cover rounded-md bg-zinc-900 border border-[#22222a]" />
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-xs text-zinc-300 line-clamp-3">{item.prompt}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] text-[#8b5cf6] font-mono bg-[#8b5cf6]/10 px-1.5 py-0.5 rounded">{item.ratio}</span>
                      <a href={item.url} download="history_image.jpg" className="p-1 text-zinc-500 hover:text-white transition-colors" title="Download">
                        <Download className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
