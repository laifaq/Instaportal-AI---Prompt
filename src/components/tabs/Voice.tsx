import { useState, useRef } from "react";
import { Sparkles, Loader2, Play, Download } from "lucide-react";
import { generateAudio } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { VOICE_MODELS } from "@/constants";

export function Voice() {
  const [text, setText] = useState("");
  const [selectedVoice, setSelectedVoice] = useState(VOICE_MODELS.female[0]);
  const [style, setStyle] = useState("Neutral");
  const [temperature, setTemperature] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<{ id: string; text: string; voice: string; url: string }[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleGenerate = async () => {
    if (!text) return;
    setIsGenerating(true);
    setAudioUrl(null);
    try {
      const base64Audio = await generateAudio({
        text,
        voiceName: selectedVoice,
        style,
        temperature,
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
      alert("Failed to generate voice.");
    } finally {
      setIsGenerating(false);
    }
  };
  
  // ... (addWavHeader and return JSX with history rendering)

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
      <div className="lg:col-span-4 space-y-8">
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Text Input
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to synthesize..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 min-h-[150px] focus:outline-none focus:border-emerald-500/50"
          />
        </section>
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Voice Settings
          </div>
          <div className="space-y-4">
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200"
            >
              <optgroup label="Female">
                {VOICE_MODELS.female.map((v) => <option key={v} value={v}>{v}</option>)}
              </optgroup>
              <optgroup label="Male">
                {VOICE_MODELS.male.map((v) => <option key={v} value={v}>{v}</option>)}
              </optgroup>
            </select>
            <input
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="Style Instruction (e.g., Excited, Professional)"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200"
            />
            <div className="space-y-1">
              <label className="text-xs text-zinc-400">Temperature: {temperature}</label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </section>
        <button
          onClick={handleGenerate}
          disabled={!text || isGenerating}
          className={cn("w-full py-4 rounded-xl font-bold text-sm uppercase flex items-center justify-center gap-2", !text || isGenerating ? "bg-zinc-800 text-zinc-500" : "bg-emerald-500 text-black")}
        >
          {isGenerating ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : <><Play className="w-4 h-4" /> Generate Speech</>}
        </button>
      </div>
      <div className="lg:col-span-8 space-y-8">
        <div className="rounded-2xl bg-zinc-900/30 border border-zinc-800/50 p-6 min-h-[300px] flex flex-col items-center justify-center">
          {!audioUrl && !isGenerating && (
            <div className="flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <Sparkles className="w-8 h-8 opacity-50" />
              <p className="text-sm font-mono">Ready to generate speech</p>
            </div>
          )}
          {isGenerating && (
            <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
          )}
          {audioUrl && (
            <div className="w-full max-w-md space-y-6 bg-zinc-950 p-6 rounded-xl border border-zinc-800">
              <h3 className="font-bold text-zinc-200 text-center">Latest Generated Audio</h3>
              <audio controls src={audioUrl} className="w-full" autoPlay />
              <div className="flex justify-center">
                <a href={audioUrl} download="voice.wav" className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm text-zinc-300 transition-colors">
                  <Download className="w-4 h-4" /> Download Audio
                </a>
              </div>
            </div>
          )}
        </div>
        {history.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-emerald-400 font-mono text-xs uppercase tracking-wider">History</h3>
            <div className="space-y-2">
              {history.map((item) => (
                <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-zinc-200 truncate max-w-xs">{item.text}</p>
                    <p className="text-xs text-zinc-500 font-mono">{item.voice}</p>
                  </div>
                  <audio controls src={item.url} className="h-8" />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
