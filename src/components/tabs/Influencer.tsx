import { useState, useEffect } from "react";
import { Sparkles, Loader2, Aperture, Copy, Check, ChevronDown, ChevronUp, Share2, Edit2, RefreshCw, Image as ImageIcon, Type } from "lucide-react";
import { ASPECT_RATIOS } from "@/constants";
import { generateInfluencerPrompts, type PromptVariant } from "@/services/gemini";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { ImageUpload } from "@/components/ImageUpload";

const GENDERS = ["Female", "Male", "Non-binary", "Androgynous"];
const AGES = ["18-24", "25-34", "35-44", "45-54", "55+"];
const ETHNICITIES = ["Asian", "Caucasian", "Hispanic", "African", "Middle Eastern", "Mixed", "South Asian", "Custom (Input Manual)"];
const HAIR_COLORS = ["Black", "Brown", "Blonde", "Red", "Silver", "Pink", "Blue", "Custom (Input Manual)"];
const BACKGROUNDS = ["Latar Polos (Putih/Abu-abu)", "Solid Color (Warna Pastel/Gelap)", "Studio Gradient", "Urban Street", "Cozy Cafe", "Nature/Outdoors", "Custom (Input Manual)"];

const HAIR_STYLES_BY_GENDER: Record<string, string[]> = {
  "Female": ["Long Wavy", "Short Bob", "Pixie Cut", "Ponytail", "Messy Bun", "Straight Long", "Curly", "Braids"],
  "Male": ["Short Back and Sides", "Buzz Cut", "Pompadour", "Messy Fringe", "Slicked Back", "Undercut", "Long Hair", "Curly Top"],
  "Non-binary": ["Short Bob", "Buzz Cut", "Messy Fringe", "Long Wavy", "Undercut", "Curly", "Mullet"],
  "Androgynous": ["Short Bob", "Buzz Cut", "Messy Fringe", "Long Wavy", "Undercut", "Curly", "Mullet"],
};

const FACE_TYPES = [
  "Wajah natural",
  "Detail berpori-pori kecil",
  "Pori-pori besar",
  "Berjerawat",
  "Wajah detail bintik-bintik (seperti orang Eropa)",
  "Wajah glowing",
  "Wajah natural sedikit glowing",
  "Wajah super mulus glowing",
  "Wajah full makeup",
  "Wajah sedikit makeup"
];

export function Influencer() {
  const [gender, setGender] = useState(GENDERS[0]);
  const [age, setAge] = useState(AGES[0]);
  const [ethnicity, setEthnicity] = useState(ETHNICITIES[0]);
  const [customEthnicity, setCustomEthnicity] = useState("");
  const [faceType, setFaceType] = useState(FACE_TYPES[0]);
  const [background, setBackground] = useState(BACKGROUNDS[0]);
  const [customBackground, setCustomBackground] = useState("");
  
  const [hairColor, setHairColor] = useState(HAIR_COLORS[0]);
  const [customHairColor, setCustomHairColor] = useState("");
  
  const [hairStyleMode, setHairStyleMode] = useState<"dropdown" | "manual" | "image">("dropdown");
  const [hairStyle, setHairStyle] = useState(HAIR_STYLES_BY_GENDER[GENDERS[0]][0]);
  const [customHairStyle, setCustomHairStyle] = useState("");
  const [hairStyleImage, setHairStyleImage] = useState<string | null>(null);

  const [selectedAspectRatio, setSelectedAspectRatio] = useState(ASPECT_RATIOS[0]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<PromptVariant[] | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedPromptIndex, setExpandedPromptIndex] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  // Update default hair style when gender changes
  useEffect(() => {
    setHairStyle(HAIR_STYLES_BY_GENDER[gender][0]);
  }, [gender]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setResults(null);
    setExpandedPromptIndex(null);
    setEditingIndex(null);
    
    const finalEthnicity = ethnicity === "Custom (Input Manual)" ? customEthnicity : ethnicity;
    const finalHairColor = hairColor === "Custom (Input Manual)" ? customHairColor : hairColor;
    const finalBackground = background === "Custom (Input Manual)" ? customBackground : background;
    
    let finalHairStyle = hairStyle;
    if (hairStyleMode === "manual") finalHairStyle = customHairStyle;
    if (hairStyleMode === "image") finalHairStyle = "Analyze from reference image";

    try {
      const variants = await generateInfluencerPrompts({
        gender, 
        age, 
        ethnicity: finalEthnicity, 
        faceType,
        hairStyle: finalHairStyle, 
        hairColor: finalHairColor, 
        hairStyleImage: hairStyleMode === "image" ? hairStyleImage : null,
        background: finalBackground,
        aspectRatio: selectedAspectRatio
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
      <div className="lg:col-span-4 space-y-8 h-[calc(100vh-12rem)] overflow-y-auto pr-2 custom-scrollbar">
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Basic Details
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-400">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
                {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-400">Age</label>
              <select value={age} onChange={(e) => setAge(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
                {AGES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Ethnicity</label>
            <select value={ethnicity} onChange={(e) => setEthnicity(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
              {ETHNICITIES.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
            {ethnicity === "Custom (Input Manual)" && (
              <input
                type="text"
                placeholder="e.g., Japanese-Brazilian mix"
                value={customEthnicity}
                onChange={(e) => setCustomEthnicity(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 mt-2 focus:outline-none focus:border-emerald-500/50"
              />
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Face Type / Skin Detail</label>
            <select value={faceType} onChange={(e) => setFaceType(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
              {FACE_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Hair Styling
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Hair Color</label>
            <select value={hairColor} onChange={(e) => setHairColor(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
              {HAIR_COLORS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
            {hairColor === "Custom (Input Manual)" && (
              <input
                type="text"
                placeholder="e.g., Neon Green with Black Roots"
                value={customHairColor}
                onChange={(e) => setCustomHairColor(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 mt-2 focus:outline-none focus:border-emerald-500/50"
              />
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Hair Style</label>
            <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800 mb-2">
              <button
                onClick={() => setHairStyleMode("dropdown")}
                className={cn("flex-1 text-xs py-1.5 rounded-md transition-colors", hairStyleMode === "dropdown" ? "bg-zinc-800 text-zinc-200" : "text-zinc-500 hover:text-zinc-300")}
              >
                Presets
              </button>
              <button
                onClick={() => setHairStyleMode("manual")}
                className={cn("flex-1 text-xs py-1.5 rounded-md transition-colors", hairStyleMode === "manual" ? "bg-zinc-800 text-zinc-200" : "text-zinc-500 hover:text-zinc-300")}
              >
                Manual
              </button>
              <button
                onClick={() => setHairStyleMode("image")}
                className={cn("flex-1 text-xs py-1.5 rounded-md transition-colors", hairStyleMode === "image" ? "bg-zinc-800 text-zinc-200" : "text-zinc-500 hover:text-zinc-300")}
              >
                Image Ref
              </button>
            </div>

            {hairStyleMode === "dropdown" && (
              <select value={hairStyle} onChange={(e) => setHairStyle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
                {HAIR_STYLES_BY_GENDER[gender].map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            )}

            {hairStyleMode === "manual" && (
              <input
                type="text"
                placeholder="e.g., Messy bun with loose strands framing the face"
                value={customHairStyle}
                onChange={(e) => setCustomHairStyle(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
              />
            )}

            {hairStyleMode === "image" && (
              <div className="mt-2 grid grid-cols-2 gap-4">
                <ImageUpload label="Upload Hair Style Reference" image={hairStyleImage} onImageChange={setHairStyleImage} />
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Environment & Output
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Background</label>
            <select value={background} onChange={(e) => setBackground(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200">
              {BACKGROUNDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            {background === "Custom (Input Manual)" && (
              <input
                type="text"
                placeholder="e.g., Cyberpunk neon alleyway"
                value={customBackground}
                onChange={(e) => setCustomBackground(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-200 mt-2 focus:outline-none focus:border-emerald-500/50"
              />
            )}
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
          disabled={isGenerating || (hairStyleMode === "image" && !hairStyleImage)}
          className={cn("w-full py-4 rounded-xl font-bold text-sm uppercase flex items-center justify-center gap-2", (isGenerating || (hairStyleMode === "image" && !hairStyleImage)) ? "bg-zinc-800 text-zinc-500" : "bg-emerald-500 text-black")}
        >
          {isGenerating ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : <><Aperture className="w-4 h-4" /> Generate Prompts</>}
        </button>
      </div>
      <div className="lg:col-span-8">
        <div className="h-full rounded-2xl bg-zinc-900/30 border border-zinc-800/50 p-6 min-h-[600px]">
          {!results && !isGenerating && (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <Sparkles className="w-8 h-8 opacity-50" />
              <p className="text-sm font-mono">Influencer Prompts</p>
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
                      {gender}, {age}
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
