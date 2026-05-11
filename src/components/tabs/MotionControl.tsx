import { useState } from "react";
import { Loader2, Download, Settings2, Key, Box, Eye, EyeOff, ExternalLink, Layers, Film, Video as VideoIcon } from "lucide-react";
import { generateMotionControl } from "@/services/freepik";
import { cn } from "@/lib/utils";
import { ImageUpload } from "@/components/ImageUpload";
import { VideoUpload } from "@/components/VideoUpload";

const ORIENTATIONS = ["video", "image"];

export function MotionControl() {
  const [prompt, setPrompt] = useState("");
  const [inputImage, setInputImage] = useState<string | null>(null);
  const [inputVideo, setInputVideo] = useState<string | null>(null);
  
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [orientation, setOrientation] = useState(ORIENTATIONS[0]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [taskResult, setTaskResult] = useState<any | null>(null);
  const [history, setHistory] = useState<{ id: string; prompt: string; result: any }[]>([]);

  const handleGenerate = async () => {
    if (!inputImage || !inputVideo || !apiKey) {
      if (!apiKey) alert("Please enter your Magnific/Freepik API Key.");
      else alert("Please upload both an image and a reference video.");
      return;
    }
    setIsGenerating(true);
    setTaskResult(null);
    try {
      const response = await generateMotionControl({
        imageUrl: inputImage,
        videoUrl: inputVideo,
        prompt,
        apiKey,
      });

      setTaskResult(response);
      
      const newHistoryItem = { id: Date.now().toString(), prompt, result: response };
      setHistory(prev => [newHistoryItem, ...prev]);
    } catch (error: any) {
      console.error(error);
      alert(`Failed to start motion control task: ${error.message || 'Unknown error'}. Note: If using local uploads, the API may require public URLs.`);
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
            <Settings2 className="w-5 h-5 text-[#ec4899]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">Motion Settings</h2>
            <p className="text-xs text-zinc-500">Powered by Kling 2.6 (Freepik)</p>
          </div>
        </div>

        {/* API Key Card */}
        <div className="bg-[#141419] border border-[#22222a] rounded-xl p-4 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#ec4899]/10 border border-[#ec4899]/30 flex items-center justify-center shrink-0">
              <Key className="w-4 h-4 text-[#ec4899]" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Freepik API</h3>
                <a 
                  href="https://magnific.com/" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-xs text-[#ec4899] hover:underline flex items-center gap-1"
                >
                  Get Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-zinc-500 mb-3 mt-0.5">Use your Magnific/Freepik API key</p>
              
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter API Key..."
                    className="w-full bg-[#0a0a0c] border border-[#22222a] rounded-md px-3 py-1.5 text-xs text-emerald-500 tracking-widest focus:outline-none focus:border-[#ec4899]/50"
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
              <Film className="w-4 h-4 text-[#ec4899]" />
              <label className="text-sm font-bold text-white">Orientation Match</label>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                className="flex-1 bg-[#141419] border border-[#22222a] rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-[#ec4899]/50"
              >
                {ORIENTATIONS.map((ori) => (
                  <option key={ori} value={ori}>{ori.charAt(0).toUpperCase() + ori.slice(1)}</option>
                ))}
              </select>
            </div>
            <p className="text-[10px] text-zinc-500 px-1">
              "Video" aligns with max 30s. "Image" follows camera up to 10s.
            </p>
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
              <option>Kling 2.6 Std - Motion Control</option>
            </select>
          </div>
        </div>

        {/* Generate Acton */}
        <div className="mt-8 pt-8 border-t border-[#22222a] space-y-4 pb-12 lg:pb-0">
          <div className="bg-[#141419] border border-[#22222a] rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-400">
              <Layers className="w-4 h-4" />
              Cost: API Credits
            </div>
            <span className="text-xs text-[#ec4899] font-mono">Status: Ready</span>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={!inputImage || !inputVideo || isGenerating}
            className={cn(
               "w-full py-4 rounded-xl font-bold text-sm uppercase flex items-center justify-center gap-2 transition-all",
               (!inputImage || !inputVideo || isGenerating)
                 ? "bg-[#ec4899] opacity-50 cursor-not-allowed text-black" 
                 : "bg-[#ec4899] hover:bg-[#db2777] text-[#4c1d95] shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.5)]"
            )}
          >
            {isGenerating ? <><Loader2 className="w-5 h-5 animate-spin" /> Starting Task...</> : <><Film className="w-5 h-5" /> Generate Motion</>}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL - Main Content Area */}
      <div className="lg:col-span-8 space-y-6 pt-4">
        
        {/* INPUT AREA */}
        <section className="bg-[#141419] border border-[#22222a] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#ec4899] font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-[#ec4899]" />
            Motion Control Inputs
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
            <div className="space-y-2">
              <ImageUpload
                label="Target Character Image"
                image={inputImage}
                onImageChange={setInputImage}
                className="w-full"
              />
              <p className="text-[10px] text-zinc-500 font-mono text-center pt-2">Max 10MB (JPG, PNG)</p>
            </div>
            <div className="space-y-2">
              <VideoUpload
                label="Reference Motion Video"
                video={inputVideo}
                onVideoChange={setInputVideo}
                className="w-full"
              />
              <p className="text-[10px] text-zinc-500 font-mono text-center pt-2">3-30 seconds (MP4, WEBM)</p>
            </div>
          </div>
          <div className="w-full pt-4 border-t border-[#22222a]">
             <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Optional prompt to guide motion transfer... (max 2500 chars)"
              className="w-full h-full bg-[#0a0a0c] border border-[#22222a] rounded-xl px-4 py-3 text-sm text-zinc-200 min-h-[80px] focus:outline-none focus:border-[#ec4899]/50 resize-y"
              maxLength={2500}
            />
          </div>
        </section>

        {/* OUTPUT AREA */}
        <div className="bg-[#141419] border border-[#22222a] rounded-2xl p-6 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#ec4899]/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 w-full flex flex-col items-center justify-center">
            {!taskResult && !isGenerating && (
              <div className="flex flex-col items-center justify-center text-zinc-500 space-y-4">
                <VideoIcon className="w-10 h-10 opacity-30" />
                <p className="text-sm font-mono tracking-wide px-8 text-center">Ready to generate. Upload character image and reference video.</p>
              </div>
            )}
            {isGenerating && (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-[#ec4899] animate-spin" />
                <p className="text-xs font-mono text-[#ec4899] animate-pulse">Submitting Task API...</p>
              </div>
            )}
            {taskResult && (
              <div className="w-full max-w-2xl space-y-6 bg-[#0a0a0c] p-6 rounded-2xl border border-[#22222a] shadow-xl text-center">
                <div className="flex flex-col items-center gap-2 mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#ec4899]/20 flex items-center justify-center text-[#ec4899]">
                     <Film className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-zinc-200">Task Successfully Started!</h3>
                  <p className="text-xs text-zinc-400">Your motion control video is being generated.</p>
                </div>
                
                <div className="bg-[#141419] text-left p-4 rounded-xl border border-[#22222a] font-mono text-[10px] text-emerald-400 overflow-x-auto">
                  <pre>{JSON.stringify(taskResult, null, 2)}</pre>
                </div>
                
                <p className="text-xs text-[#ec4899] bg-[#ec4899]/10 px-4 py-2 rounded-lg border border-[#ec4899]/20 inline-block">
                  Note: The actual video creation is asynchronous. You would typically need a webhook to receive the final video URL.
                </p>
              </div>
            )}
          </div>
        </div>
        
        {history.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-zinc-400 font-mono text-xs uppercase tracking-wider">Task History</h3>
              <span className="text-xs text-zinc-600">{history.length} items</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((item) => (
                <div key={item.id} className="bg-[#141419] border border-[#22222a] rounded-lg p-3 flex items-start gap-4 hover:border-[#33333e] transition-colors">
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-xs font-mono text-zinc-300">Task Started</p>
                    <div className="text-[10px] text-[#ec4899] font-mono truncate">{JSON.stringify(item.result)}</div>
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
