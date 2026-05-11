import { useState, useRef } from "react";
import { Sparkles, Loader2, Play, Download, Settings2, Key, User, Box, Mic, Eye, EyeOff, ExternalLink, Layers } from "lucide-react";
import { generateAudio } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { VOICE_MODELS } from "@/constants";

export function Voice() {
  const [text, setText] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(VOICE_MODELS.female[0]);
  const [stability, setStability] = useState(50);
  const [clarity, setClarity] = useState(75);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<{ id: string; text: string; voice: string; url: string }[]>([]);

  // Map stability to temperature: 
  // High stability (100) = low temperature (0)
  // Low stability (0) = high temperature (1)
  const temperature = (100 - stability) / 100;

  const handleGenerate = async () => {
    if (!text || !apiKey) {
      if (!apiKey) alert("Please enter your Gemini API Key.");
      return;
    }
    setIsGenerating(true);
    setAudioUrl(null);
    try {
      const base64Audio = await generateAudio({
        text,
        voiceName: selectedVoice,
        style: "Neutral",
        temperature,
        apiKey,
      });

      // Convert base64 to Uint8Array
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Add WAV header (Assuming 16-bit PCM, 24000 Hz, Mono)
      const wavData = addWavHeader(bytes, 24000);
      const blob = new Blob([wavData], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      
      const newHistoryItem = { id: Date.now().toString(), text, voice: selectedVoice, url };
      setHistory(prev => [newHistoryItem, ...prev]);
    } catch (error) {
      console.error(error);
      alert("Failed to generate voice. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const addWavHeader = (pcmData: Uint8Array, sampleRate: number): Uint8Array => {
    const header = new ArrayBuffer(44);
    const view = new DataView(header);
    
    // RIFF
    view.setUint32(0, 0x46464952, true); // "RIFF"
    view.setUint32(4, 36 + pcmData.length, true); // File size
    view.setUint32(8, 0x45564157, true); // "WAVE"
    
    // fmt
    view.setUint32(12, 0x20746d66, true); // "fmt "
    view.setUint32(16, 16, true); // Subchunk1Size
    view.setUint16(20, 1, true); // AudioFormat (1 = PCM)
    view.setUint16(22, 1, true); // NumChannels (1 = Mono)
    view.setUint32(24, sampleRate, true); // SampleRate
    view.setUint32(28, sampleRate * 2, true); // ByteRate
    view.setUint16(32, 2, true); // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample
    
    // data
    view.setUint32(36, 0x61746164, true); // "data"
    view.setUint32(40, pcmData.length, true); // Subchunk2Size
    
    const wav = new Uint8Array(44 + pcmData.length);
    wav.set(new Uint8Array(header), 0);
    wav.set(pcmData, 44);
    return wav;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* LEFT PANEL */}
      <div className="lg:col-span-4 bg-[#0a0a0c] border-r border-[#1a1a20] p-6 lg:-ml-6 lg:-my-8 space-y-8 min-h-screen">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#141419] border border-[#22222a] flex items-center justify-center">
            <Settings2 className="w-5 h-5 text-[#ff6a00]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">Voice Settings</h2>
            <p className="text-xs text-zinc-500">Powered by Gemini</p>
          </div>
        </div>

        {/* API Key Card */}
        <div className="bg-[#141419] border border-[#22222a] rounded-xl p-4 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#ff6a00]/10 border border-[#ff6a00]/30 flex items-center justify-center shrink-0">
              <Key className="w-4 h-4 text-[#ff6a00]" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Gemini API</h3>
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-xs text-[#ff6a00] hover:underline flex items-center gap-1"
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
                    className="w-full bg-[#0a0a0c] border border-[#22222a] rounded-md px-3 py-1.5 text-xs text-emerald-500 tracking-widest focus:outline-none focus:border-[#ff6a00]/50"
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
              <User className="w-4 h-4 text-[#ff6a00]" />
              <label className="text-sm font-bold text-white">Voice Actor</label>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="flex-1 bg-[#141419] border border-[#22222a] rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-[#ff6a00]/50"
              >
                <optgroup label="Female">
                  {VOICE_MODELS.female.map((v) => <option key={v} value={v}>{v}</option>)}
                </optgroup>
                <optgroup label="Male">
                  {VOICE_MODELS.male.map((v) => <option key={v} value={v}>{v}</option>)}
                </optgroup>
              </select>
              <div className="w-8 h-8 rounded-lg border border-[#22222a] shrink-0 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-[#ff6a00]" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-zinc-400" />
              <label className="text-sm font-bold text-white">Voice Model</label>
            </div>
            <select
              disabled
              className="w-full bg-[#141419] border border-[#22222a] rounded-lg px-3 py-2.5 text-sm text-zinc-400 opacity-80 cursor-not-allowed"
            >
              <option>Gemini 3.1 Flash TTS</option>
            </select>
          </div>

          {/* Settings Sliders */}
          <div className="pt-4 space-y-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-white">Stability</label>
                <span className="text-sm font-bold text-[#ff6a00]">{stability}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={stability}
                onChange={(e) => setStability(parseInt(e.target.value))}
                className="w-full accent-[#ff6a00] bg-[#22222a] h-1.5 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#ff6a00] [&::-webkit-slider-thumb]:rounded-full"
              />
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono tracking-wide">
                <span>More Expressive</span>
                <span>More Stable</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-white">Clarity + Similarity</label>
                <span className="text-sm font-bold text-[#ff6a00]">{clarity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={clarity}
                onChange={(e) => setClarity(parseInt(e.target.value))}
                className="w-full accent-[#ff6a00] bg-[#22222a] h-1.5 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#ff6a00] [&::-webkit-slider-thumb]:rounded-full"
              />
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono tracking-wide">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>
          </div>
        </div>

        {/* Generate Acton */}
        <div className="mt-8 pt-8 border-t border-[#22222a] space-y-4 pb-12 lg:pb-0">
          <div className="bg-[#141419] border border-[#22222a] rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-400">
              <Layers className="w-4 h-4" />
              Cost: 1 req
            </div>
            <span className="text-xs text-[#ff6a00] font-mono">Status: Ready</span>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={!text || isGenerating}
            className={cn(
               "w-full py-4 rounded-xl font-bold text-sm uppercase flex items-center justify-center gap-2 transition-all",
               !text || isGenerating 
                 ? "bg-[#ff6a00] opacity-50 cursor-not-allowed text-black" 
                 : "bg-[#ff6a00] hover:bg-[#ff8022] text-[#3d1300] shadow-[0_0_20px_rgba(255,106,0,0.3)] hover:shadow-[0_0_30px_rgba(255,106,0,0.5)]"
            )}
          >
            {isGenerating ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Mic className="w-5 h-5" /> Generate Voiceover</>}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL - Main Content Area */}
      <div className="lg:col-span-8 space-y-6 pt-4">
        
        {/* TEXT INPUT AREA */}
        <section className="bg-[#141419] border border-[#22222a] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#ff6a00] font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-[#ff6a00]" />
            Text Input
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter the script or text you want to synthesize into voice..."
            className="w-full bg-[#0a0a0c] border border-[#22222a] rounded-xl px-4 py-3 text-sm text-zinc-200 min-h-[150px] focus:outline-none focus:border-[#ff6a00]/50 resize-y"
          />
        </section>

        {/* OUTPUT AREA */}
        <div className="bg-[#141419] border border-[#22222a] rounded-2xl p-6 min-h-[300px] flex flex-col items-center justify-center relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#ff6a00]/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 w-full flex flex-col items-center justify-center">
            {!audioUrl && !isGenerating && (
              <div className="flex flex-col items-center justify-center text-zinc-500 space-y-4">
                <Mic className="w-10 h-10 opacity-30" />
                <p className="text-sm font-mono tracking-wide px-8 text-center">Ready to generate speech. Configure your settings on the left and enter text above.</p>
              </div>
            )}
            {isGenerating && (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-[#ff6a00] animate-spin" />
                <p className="text-xs font-mono text-[#ff6a00] animate-pulse">Synthesizing Voice...</p>
              </div>
            )}
            {audioUrl && (
              <div className="w-full max-w-lg space-y-6 bg-[#0a0a0c] p-6 rounded-2xl border border-[#22222a] shadow-xl">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-zinc-200">Generated Audio</h3>
                  <span className="text-xs px-2 py-1 bg-[#ff6a00]/10 text-[#ff6a00] border border-[#ff6a00]/20 rounded-md font-mono">{selectedVoice}</span>
                </div>
                
                <audio controls src={audioUrl} className="w-full" autoPlay />
                
                <div className="flex justify-end pt-2 border-t border-[#22222a]">
                  <a href={audioUrl} download={`voice_${selectedVoice.toLowerCase()}.wav`} className="flex items-center gap-2 px-4 py-2 bg-[#ff6a00] hover:bg-[#ff8022] rounded-lg text-sm font-semibold text-[#3d1300] transition-colors shadow-lg">
                    <Download className="w-4 h-4" /> Download Audio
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
            <div className="space-y-3">
              {history.map((item) => (
                <div key={item.id} className="bg-[#141419] border border-[#22222a] rounded-lg p-4 flex items-center justify-between gap-6 hover:border-[#33333e] transition-colors">
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-sm text-zinc-300 truncate">{item.text}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#ff6a00] font-mono bg-[#ff6a00]/10 px-1.5 py-0.5 rounded">{item.voice}</span>
                      <span className="text-[10px] text-zinc-600 font-mono">Gemini TTS</span>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-3">
                    <audio controls src={item.url} className="h-9 w-48 [&::-webkit-media-controls-panel]:bg-[#0a0a0c] [&::-webkit-media-controls-current-time-display]:text-zinc-400 [&::-webkit-media-controls-time-remaining-display]:text-zinc-400 [&::-webkit-media-controls-play-button]:brightness-200" />
                    <a href={item.url} download={`history_${item.voice.toLowerCase()}.wav`} className="p-2 bg-[#22222a] hover:bg-[#33333e] rounded-lg text-zinc-400 hover:text-white transition-colors" title="Download">
                      <Download className="w-4 h-4" />
                    </a>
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
