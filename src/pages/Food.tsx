import { ArrowLeft, MoreVertical, Plus, Sparkles, UtensilsCrossed, Loader2, Lock, Crown, Flame, Leaf, Droplets, X, Send } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { GoogleGenAI, Type } from "@google/genai";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "../lib/utils";
import { toast } from "sonner";

export function Food() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isPremium = profile?.subscription === "premium" || profile?.subscription === "pro" || profile?.subscription === "diamond";

  const [aiDinner, setAiDinner] = useState<{
    name: string;
    description: string;
    protein: number;
    carbs: number;
    fats: number;
    calories: number;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [isLoggingCustomMeal, setIsLoggingCustomMeal] = useState(false);
  const [customMealInput, setCustomMealInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [customMealResult, setCustomMealResult] = useState<{
    name: string;
    protein: number;
    carbs: number;
    fats: number;
    calories: number;
    micros: string;
  } | null>(null);

  const generateDinnerSuggestion = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-preview",
        contents: `Suggest a healthy, high-protein Indian dinner recipe based on these user stats:
        Goal: ${profile?.goal || 'Balance'}
        Maintenance Calories: ${profile?.maintenanceCalories || 2000}
        
        Focus strictly on authentic Indian cuisine (e.g., Paneer, Dal, Chicken Tikka, Roti, Rice, etc.).
        Include the name, a short description (ingredients), protein (g), carbs (g), fats (g), and total calories. Return ONLY a JSON object with these keys: name, description, protein, carbs, fats, calories.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fats: { type: Type.NUMBER },
              calories: { type: Type.NUMBER },
            },
            required: ["name", "description", "protein", "carbs", "fats", "calories"]
          }
        }
      });
      
      if (response.text) {
        setAiDinner(JSON.parse(response.text));
        toast.success("AI generated a new Indian meal for you!");
      } else {
        throw new Error("No response text received");
      }
    } catch (error) {
      console.error("Failed to generate dinner suggestion:", error);
      toast.error("Failed to generate meal suggestion. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const analyzeCustomMeal = async () => {
    if (!customMealInput.trim()) return;
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-preview",
        contents: `Analyze the following meal and provide the estimated macros and key micronutrients.
        Meal: "${customMealInput}"
        
        Return ONLY a JSON object with these keys: name (a clean name for the meal), protein (number in grams), carbs (number in grams), fats (number in grams), calories (number), micros (a short string listing key vitamins/minerals).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fats: { type: Type.NUMBER },
              calories: { type: Type.NUMBER },
              micros: { type: Type.STRING },
            },
            required: ["name", "protein", "carbs", "fats", "calories", "micros"]
          }
        }
      });
      
      if (response.text) {
        setCustomMealResult(JSON.parse(response.text));
        toast.success("Meal analyzed successfully!");
      } else {
        throw new Error("No response text received");
      }
    } catch (error) {
      console.error("Failed to analyze meal:", error);
      toast.error("Failed to analyze meal. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative overflow-hidden">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-transparent backdrop-blur-xl flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-variant transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-on-surface" />
          </button>
          <h1 className="font-headline text-on-surface font-bold tracking-tight text-xl">
            Nutrition
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/profile" className="w-10 h-10 rounded-full overflow-hidden border border-primary/20 hover:border-primary transition-colors">
            <img
              className="w-full h-full object-cover"
              alt="User"
              src={user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuASk0LuMJW1g6o55Nl83p29LMg2NJb5o6KKEbuGSrmfRWM-heLeiC_1gmIS6D1pv4TUAhR1iZKvofaKNm4ASDWNmKFW-b5h752PBdfSIj6Wla4quQCOuIG4gfyE_FxKpYwx0g59x2ozp12qMpI-As6SNM9H13gSNpDhqQyOq3uiIC7w3lsJBfvdYjlZ6lIWzQeW-FIJinvrVhQaRvxJxZm5VvXXBNv-P1cd3vFGzjc-pJZk5pCCGMIcI-DhG2VeSj3ul4mWIXqJA3s"}
            />
          </Link>
        </div>
      </header>

      <main className="pt-24 pb-32 px-6 max-w-2xl mx-auto space-y-10 relative z-10">
        {/* Summary Dashboard */}
        <section className="relative">
          <div className="mb-8">
            <Link 
              to={isPremium ? "/pro-meal-planner" : "/diamond"}
              className="w-full kinetic-gradient p-[1px] rounded-2xl block group"
            >
              <div className="bg-surface-container-highest rounded-2xl p-4 flex items-center justify-between transition-colors group-hover:bg-surface-container-highest/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <Crown className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-on-surface">Pro Meal Planner</h3>
                    <p className="text-xs text-on-surface-variant">AI generated full day plans</p>
                  </div>
                </div>
                {!isPremium ? (
                  <Lock className="w-5 h-5 text-on-surface-variant" />
                ) : (
                  <ArrowLeft className="w-5 h-5 text-primary rotate-180" />
                )}
              </div>
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold">
              Remaining Daily
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-7xl font-extrabold tracking-tighter text-on-surface">
                1,240
              </span>
              <span className="font-headline text-2xl font-bold text-primary">
                kcal
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div className="h-full kinetic-gradient w-[65%]"></div>
              </div>
              <span className="font-label text-[10px] text-slate-400 mt-2 uppercase tracking-widest">
                Protein
              </span>
              <span className="font-headline text-lg font-bold">112g</span>
            </div>
            <div className="flex flex-col gap-1">
              <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[40%]"></div>
              </div>
              <span className="font-label text-[10px] text-slate-400 mt-2 uppercase tracking-widest">
                Carbs
              </span>
              <span className="font-headline text-lg font-bold">145g</span>
            </div>
            <div className="flex flex-col gap-1">
              <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div className="h-full bg-tertiary w-[80%]"></div>
              </div>
              <span className="font-label text-[10px] text-slate-400 mt-2 uppercase tracking-widest">
                Fats
              </span>
              <span className="font-headline text-lg font-bold">42g</span>
            </div>
          </div>
        </section>

        {/* Meal Sections */}
        <div className="space-y-12">
          {/* Breakfast */}
          <section>
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="font-headline text-2xl font-extrabold tracking-tight">
                  Breakfast
                </h2>
                <p className="font-label text-sm text-on-surface-variant">
                  Recommended: 450 - 600 kcal
                </p>
              </div>
              <span className="font-headline text-xl font-bold text-on-surface/60">
                480 kcal
              </span>
            </div>

            <div className="space-y-4">
              {/* Meal Card */}
              <div className="glass-card rounded-[24px] overflow-hidden flex items-stretch p-4 gap-4">
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden">
                  <img
                    className="w-full h-full object-cover"
                    alt="Berry Smoothie Bowl"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtc_TypMEL4qNbGZuqlgGc3_hOR3yVZPCeboo5R3m70sJ5t6vt_o2UaMGYvyMP8DK4fC-XMIzojCFYPgRDQAChY5ZAm7A0Q-5km6zOdkVooe4KQx5gfvYuQ-XGRURvB0vCRMGusix18yJGuTc4KqRtKFpnwjfDuy6cBASQJ5trlG75Lb2GqfG1aQPkm_-MIxRQ4zS7MVWsNa1pJYas3frqRF0ZZ4y4Pc-ds1UVUa9BWh3-h6m2x62Tnr6E1ytZWTd-oFz6Si-95gE"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start">
                    <h3 className="font-headline font-bold text-lg">
                      Berry Smoothie Bowl
                    </h3>
                    <MoreVertical className="w-4 h-4 text-slate-500" />
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Acai, Granola, Mixed Berries
                  </p>
                  <div className="flex gap-4 mt-3">
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                        P
                      </span>
                      <span className="text-xs font-bold">12g</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                        C
                      </span>
                      <span className="text-xs font-bold">64g</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                        F
                      </span>
                      <span className="text-xs font-bold">8g</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Lunch */}
          <section>
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="font-headline text-2xl font-extrabold tracking-tight">
                  Lunch
                </h2>
                <p className="font-label text-sm text-on-surface-variant">
                  Recommended: 600 - 800 kcal
                </p>
              </div>
              <button className="flex items-center gap-1 text-primary font-bold text-sm">
                <Plus className="w-4 h-4" />
                Log
              </button>
            </div>

            <div className="space-y-4">
              {/* AI Suggested Meal Card */}
              <div className="glass-card rounded-[24px] overflow-hidden flex items-stretch p-4 gap-4 border-primary/20 bg-primary/5">
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden relative">
                  <img
                    className="w-full h-full object-cover"
                    alt="Miso Glazed Salmon"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBIJSGlAJ1WmRkAWXiRF8J1K5KFDtPjoz9RrrNMa_VhDMFw4YKoW4sIpADy0egCsUegkfbbEUC0HyRrcMSKLS9hx0abLafnDwkBLJ8AwHw_ngKSU9lzJBYruDw65w4xOVZ37u4uTRk3nZAPyNdT2dRuo0ZbCGSI4-dbml5tKmUv_nGVWjypI9Q15oJerAI7EqFx2MRXlwHrAUqeeUfDi7UMPTMjlPg3d4UceGPksvoR5jLD9N6S_MAlj_W4HeRSn39JCeM3ehTCK9s"
                  />
                  <div className="absolute inset-0 bg-primary/10 flex items-center justify-center backdrop-blur-[2px]">
                    <Sparkles className="w-6 h-6 text-primary fill-primary" />
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-headline font-bold text-lg">
                          Miso Glazed Salmon
                        </h3>
                        <span className="text-[8px] kinetic-gradient px-1.5 py-0.5 rounded-full text-on-primary font-black tracking-widest uppercase">
                          AI Pick
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1">
                        Wild caught salmon, asparagus, jasmine rice
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <div className="flex gap-4">
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                          P
                        </span>
                        <span className="text-xs font-bold">34g</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                          C
                        </span>
                        <span className="text-xs font-bold">28g</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                          F
                        </span>
                        <span className="text-xs font-bold">22g</span>
                      </div>
                    </div>
                    <span className="font-headline font-bold text-primary">
                      540 kcal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Dinner */}
          <section>
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2 className="font-headline text-2xl font-extrabold tracking-tight">
                  Dinner
                </h2>
                <p className="font-label text-sm text-on-surface-variant">
                  Upcoming
                </p>
              </div>
              <button className="flex items-center gap-1 text-slate-500 font-bold text-sm">
                <Plus className="w-4 h-4" />
                Log
              </button>
            </div>

            {aiDinner ? (
              <div className="glass-card rounded-[24px] overflow-hidden flex items-stretch p-4 gap-4 border-primary/20 bg-primary/5">
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden relative bg-surface-container-highest flex items-center justify-center">
                  <div className="absolute inset-0 bg-primary/10 flex items-center justify-center backdrop-blur-[2px]">
                    <Sparkles className="w-6 h-6 text-primary fill-primary" />
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-headline font-bold text-lg leading-tight">
                          {aiDinner.name}
                        </h3>
                        <span className="text-[8px] kinetic-gradient px-1.5 py-0.5 rounded-full text-on-primary font-black tracking-widest uppercase shrink-0">
                          AI Pick
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">
                        {aiDinner.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <div className="flex gap-4">
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                          P
                        </span>
                        <span className="text-xs font-bold">{aiDinner.protein}g</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                          C
                        </span>
                        <span className="text-xs font-bold">{aiDinner.carbs}g</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-tighter text-slate-500">
                          F
                        </span>
                        <span className="text-xs font-bold">{aiDinner.fats}g</span>
                      </div>
                    </div>
                    <span className="font-headline font-bold text-primary">
                      {aiDinner.calories} kcal
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <button 
                onClick={generateDinnerSuggestion}
                disabled={isGenerating}
                className="w-full h-32 rounded-[24px] border-2 border-dashed border-primary/30 flex flex-col items-center justify-center text-primary hover:bg-primary/5 transition-colors disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-8 h-8 mb-2 animate-spin" />
                    <p className="font-label text-xs uppercase tracking-widest">
                      Generating Suggestion...
                    </p>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-8 h-8 mb-2" />
                    <p className="font-label text-xs uppercase tracking-widest font-bold">
                      Get AI Dinner Suggestion
                    </p>
                  </>
                )}
              </button>
            )}
          </section>

          {/* Premium Meal Plans Section */}
          <section>
            <div className="flex items-center justify-between px-2 mb-4">
              <h3 className="font-headline text-lg font-bold flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                Pro Meal Plans
              </h3>
            </div>
            
            <div className={cn(
              "rounded-[24px] p-6 relative overflow-hidden",
              isPremium ? "bg-surface-container-low border border-primary/20" : "bg-surface-container-highest/50 border border-outline-variant/10"
            )}>
              {!isPremium && (
                <div className="absolute inset-0 z-10 backdrop-blur-sm bg-background/40 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center mb-4">
                    <Lock className="w-6 h-6 text-on-surface-variant" />
                  </div>
                  <h4 className="font-headline font-bold text-lg mb-2">Unlock Pro Meal Plans</h4>
                  <p className="text-sm text-on-surface-variant mb-4">Get access to highly accurate, AI-tailored meal plans.</p>
                  <button onClick={() => navigate('/profile')} className="kinetic-gradient text-on-primary font-bold py-2 px-6 rounded-full text-sm shadow-[0_0_15px_rgba(87,241,219,0.3)]">
                    Upgrade for ₹69/mo
                  </button>
                </div>
              )}
              
              <div className={cn("space-y-4", !isPremium && "opacity-30 pointer-events-none blur-[2px]")}>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-on-surface">Lean Bulk Protocol</h4>
                    <p className="text-xs text-on-surface-variant mt-1">High protein, moderate carbs</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
                    <Leaf className="w-8 h-8 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-on-surface">Plant-Based Power</h4>
                    <p className="text-xs text-on-surface-variant mt-1">100% vegan high-performance</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-28 right-6 z-[60]">
        <button 
          onClick={() => setIsLoggingCustomMeal(true)}
          className="kinetic-gradient text-on-primary px-6 py-4 rounded-full flex items-center gap-3 font-bold shadow-2xl ambient-glow active:scale-95 transition-transform"
        >
          <Plus className="w-5 h-5" />
          <span className="font-headline tracking-tight uppercase text-xs">
            Log Food
          </span>
        </button>
      </div>

      {/* Custom Meal Modal */}
      {isLoggingCustomMeal && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center p-4">
          <div className="bg-surface-container w-full max-w-md rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-outline-variant/20 max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline text-2xl font-bold">Log Custom Meal</h3>
              <button 
                onClick={() => {
                  setIsLoggingCustomMeal(false);
                  setCustomMealResult(null);
                  setCustomMealInput("");
                }} 
                className="p-2 bg-surface-container-highest rounded-full hover:bg-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 flex-grow">
              <p className="text-sm text-on-surface-variant">Describe what you ate, and our AI will estimate the macros and micros for you.</p>
              
              <div className="relative">
                <textarea
                  value={customMealInput}
                  onChange={(e) => setCustomMealInput(e.target.value)}
                  placeholder="e.g., 2 rotis, 1 bowl of dal makhani, and a side of cucumber salad..."
                  className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 min-h-[120px] text-on-surface focus:ring-1 focus:ring-primary outline-none resize-none"
                />
                <button
                  onClick={analyzeCustomMeal}
                  disabled={isAnalyzing || !customMealInput.trim()}
                  className="absolute bottom-4 right-4 w-10 h-10 rounded-full kinetic-gradient flex items-center justify-center text-on-primary disabled:opacity-50 hover:scale-105 transition-transform"
                >
                  {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>

              {customMealResult && (
                <div className="mt-6 p-5 rounded-2xl bg-primary/10 border border-primary/20 animate-in fade-in slide-in-from-bottom-4">
                  <h4 className="font-headline font-bold text-lg mb-1">{customMealResult.name}</h4>
                  <p className="text-xs text-primary font-bold mb-4">{customMealResult.calories} kcal</p>
                  
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-surface-container-lowest p-3 rounded-xl flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Protein</span>
                      <span className="font-bold">{customMealResult.protein}g</span>
                    </div>
                    <div className="bg-surface-container-lowest p-3 rounded-xl flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Carbs</span>
                      <span className="font-bold">{customMealResult.carbs}g</span>
                    </div>
                    <div className="bg-surface-container-lowest p-3 rounded-xl flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Fats</span>
                      <span className="font-bold">{customMealResult.fats}g</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-on-surface-variant mb-1 block">Key Micronutrients</span>
                    <p className="text-sm">{customMealResult.micros}</p>
                  </div>
                  
                  <button 
                    onClick={() => {
                      toast.success("Meal logged successfully!");
                      setIsLoggingCustomMeal(false);
                      setCustomMealResult(null);
                      setCustomMealInput("");
                    }}
                    className="w-full mt-4 py-3 rounded-xl kinetic-gradient text-on-primary font-bold shadow-lg"
                  >
                    Save to Diary
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Background Decoration */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px] pointer-events-none z-0"></div>

      <BottomNav />
    </div>
  );
}
