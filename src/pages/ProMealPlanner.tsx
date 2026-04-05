import { ArrowLeft, Plus, X, Loader2, Save, RefreshCw, Crown, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { GoogleGenAI, Type } from "@google/genai";
import { toast } from "sonner";
import { cn } from "../lib/utils";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

interface Meal {
  name: string;
  items: string[];
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

interface MealPlan {
  breakfast: Meal;
  lunch: Meal;
  snack: Meal;
  dinner: Meal;
  bedtime: Meal;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
}

export function ProMealPlanner() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  
  const isPremium = profile?.subscription === "premium" || profile?.subscription === "pro" || profile?.subscription === "diamond";

  const [step, setStep] = useState(1);
  
  // Step 1: Macros
  const [macros, setMacros] = useState({
    calories: profile?.maintenanceCalories?.toString() || "2000",
    protein: "150",
    carbs: "200",
    fats: "65"
  });

  // Step 2: Foods
  const [foodInput, setFoodInput] = useState("");
  const [foodList, setFoodList] = useState<string[]>([
    "Chicken breast", "Eggs", "Rice", "Oats", "Milk", "Banana", "Peanut butter", "Broccoli"
  ]);

  // Step 3: Preferences
  const [preferences, setPreferences] = useState({
    isVeg: false,
    isTuesdayVeg: false
  });

  // Result
  const [isGenerating, setIsGenerating] = useState(false);
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);

  const handleAddFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (foodInput.trim() && !foodList.includes(foodInput.trim())) {
      setFoodList([...foodList, foodInput.trim()]);
      setFoodInput("");
    }
  };

  const removeFood = (item: string) => {
    setFoodList(foodList.filter(f => f !== item));
  };

  const generatePlan = async () => {
    if (foodList.length < 3) {
      toast.error("Please add at least 3 food items to generate a plan.");
      return;
    }

    setIsGenerating(true);
    setStep(4); // Move to result view

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Generate a full day meal plan based on these exact constraints:
      
      TARGET MACROS:
      Calories: ${macros.calories} kcal
      Protein: ${macros.protein}g
      Carbs: ${macros.carbs}g
      Fats: ${macros.fats}g
      
      ALLOWED FOODS ONLY (Do NOT use any other ingredients):
      ${foodList.join(", ")}
      
      PREFERENCES:
      Vegetarian Only: ${preferences.isVeg ? "Yes" : "No"}
      Tuesday Veg Only: ${preferences.isTuesdayVeg ? "Yes" : "No"}
      
      RULES:
      1. Distribute protein evenly across meals.
      2. Adjust portion sizes to match the target macros as closely as possible.
      3. Return a JSON object with breakfast, lunch, snack, dinner, and bedtime meals.
      4. Each meal must have a 'name', an array of 'items' (e.g., "3 eggs", "200g rice"), 'calories', 'protein', 'carbs', and 'fats'.
      5. Include total daily macros at the root level.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              breakfast: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER }
                },
                required: ["name", "items", "calories", "protein", "carbs", "fats"]
              },
              lunch: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER }
                },
                required: ["name", "items", "calories", "protein", "carbs", "fats"]
              },
              snack: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER }
                },
                required: ["name", "items", "calories", "protein", "carbs", "fats"]
              },
              dinner: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER }
                },
                required: ["name", "items", "calories", "protein", "carbs", "fats"]
              },
              bedtime: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER }
                },
                required: ["name", "items", "calories", "protein", "carbs", "fats"]
              },
              totalCalories: { type: Type.NUMBER },
              totalProtein: { type: Type.NUMBER },
              totalCarbs: { type: Type.NUMBER },
              totalFats: { type: Type.NUMBER }
            },
            required: ["breakfast", "lunch", "snack", "dinner", "bedtime", "totalCalories", "totalProtein", "totalCarbs", "totalFats"]
          }
        }
      });

      if (response.text) {
        setMealPlan(JSON.parse(response.text));
        toast.success("Pro Meal Plan generated successfully!");
      } else {
        throw new Error("No response text");
      }
    } catch (error) {
      console.error("Failed to generate meal plan:", error);
      toast.error("Failed to generate plan. Please try again.");
      setStep(3); // Go back if failed
    } finally {
      setIsGenerating(false);
    }
  };

  const savePlan = async () => {
    if (!user || !mealPlan) return;
    try {
      const planRef = doc(db, "users", user.uid, "savedPlans", "currentProPlan");
      await setDoc(planRef, {
        ...mealPlan,
        savedAt: serverTimestamp(),
        macrosTarget: macros
      });
      toast.success("Meal plan saved to your profile!");
    } catch (error) {
      console.error("Error saving plan:", error);
      toast.error("Failed to save plan.");
    }
  };

  const renderMeal = (mealName: string, meal: Meal) => (
    <div className="glass-card p-5 rounded-2xl mb-4 border border-outline-variant/20">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-headline font-bold text-lg capitalize">{mealName}</h3>
        <span className="font-bold text-primary">{meal.calories} kcal</span>
      </div>
      <div className="bg-surface-container-lowest p-3 rounded-xl mb-4">
        <ul className="space-y-1">
          {meal.items.map((item, idx) => (
            <li key={idx} className="text-sm text-on-surface-variant flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary/50"></div>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex justify-between text-xs font-bold text-on-surface-variant">
        <span>P: {meal.protein}g</span>
        <span>C: {meal.carbs}g</span>
        <span>F: {meal.fats}g</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative pb-24">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 bg-surface-container-highest/80 backdrop-blur-xl flex justify-between items-center px-6 py-4 border-b border-outline-variant/20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-variant transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-on-surface" />
          </button>
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-primary" />
            <h1 className="font-headline text-on-surface font-bold tracking-tight text-xl">
              Pro Planner
            </h1>
          </div>
        </div>
      </header>

      <main className="pt-24 px-6 max-w-2xl mx-auto">
        {!isPremium ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-6 text-center animate-in fade-in duration-500">
            <div className="w-24 h-24 rounded-full bg-surface-container-highest flex items-center justify-center mb-4">
              <Lock className="w-10 h-10 text-on-surface-variant" />
            </div>
            <h2 className="font-headline text-3xl font-extrabold">Unlock Pro Meal Plans</h2>
            <p className="text-on-surface-variant max-w-md">
              Get personalized, AI-generated full day meal plans based on your exact macros and the foods you already have at home.
            </p>
            <button 
              onClick={() => navigate("/profile")}
              className="mt-8 kinetic-gradient py-4 px-8 rounded-xl font-bold text-on-primary shadow-lg hover:scale-[1.02] transition-transform flex items-center gap-2"
            >
              <Crown className="w-5 h-5" /> Upgrade to Pro
            </button>
          </div>
        ) : step === 1 ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">Step 1 of 3</p>
              <h2 className="font-headline text-3xl font-extrabold mb-2">Daily Macros</h2>
              <p className="text-on-surface-variant text-sm">Set your target macros for the day.</p>
            </div>

            <div className="space-y-4">
              <div className="glass-card p-4 rounded-2xl">
                <label className="block text-xs text-on-surface-variant uppercase tracking-wider mb-2">Target Calories (kcal)</label>
                <input 
                  type="number" 
                  value={macros.calories}
                  onChange={e => setMacros({...macros, calories: e.target.value})}
                  className="w-full bg-surface-container-lowest border-none rounded-xl p-3 text-on-surface font-bold text-xl focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="glass-card p-4 rounded-2xl">
                  <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider mb-2">Protein (g)</label>
                  <input 
                    type="number" 
                    value={macros.protein}
                    onChange={e => setMacros({...macros, protein: e.target.value})}
                    className="w-full bg-surface-container-lowest border-none rounded-xl p-2 text-on-surface font-bold focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="glass-card p-4 rounded-2xl">
                  <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider mb-2">Carbs (g)</label>
                  <input 
                    type="number" 
                    value={macros.carbs}
                    onChange={e => setMacros({...macros, carbs: e.target.value})}
                    className="w-full bg-surface-container-lowest border-none rounded-xl p-2 text-on-surface font-bold focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="glass-card p-4 rounded-2xl">
                  <label className="block text-[10px] text-on-surface-variant uppercase tracking-wider mb-2">Fats (g)</label>
                  <input 
                    type="number" 
                    value={macros.fats}
                    onChange={e => setMacros({...macros, fats: e.target.value})}
                    className="w-full bg-surface-container-lowest border-none rounded-xl p-2 text-on-surface font-bold focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={() => setStep(2)}
              className="w-full kinetic-gradient py-4 rounded-xl font-bold text-on-primary shadow-lg hover:scale-[1.02] transition-transform"
            >
              Next: Food Preferences
            </button>
          </div>
        ) : step === 2 ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">Step 2 of 3</p>
              <h2 className="font-headline text-3xl font-extrabold mb-2">Your Foods</h2>
              <p className="text-on-surface-variant text-sm">What foods do you eat regularly? We will ONLY use these.</p>
            </div>

            <div className="glass-card p-6 rounded-2xl space-y-4">
              <form onSubmit={handleAddFood} className="flex gap-2">
                <input 
                  type="text" 
                  value={foodInput}
                  onChange={e => setFoodInput(e.target.value)}
                  placeholder="e.g., Chicken breast, Rice, Eggs..."
                  className="flex-1 bg-surface-container-lowest border-none rounded-xl p-3 text-on-surface focus:ring-2 focus:ring-primary outline-none"
                />
                <button type="submit" className="bg-primary text-on-primary p-3 rounded-xl hover:bg-primary/90 transition-colors">
                  <Plus className="w-6 h-6" />
                </button>
              </form>

              <div className="flex flex-wrap gap-2 pt-4">
                {foodList.map((food, idx) => (
                  <div key={idx} className="bg-surface-container-highest px-3 py-1.5 rounded-full flex items-center gap-2 text-sm">
                    {food}
                    <button onClick={() => removeFood(food)} className="text-on-surface-variant hover:text-error transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {foodList.length === 0 && (
                  <p className="text-sm text-on-surface-variant italic w-full text-center py-4">No foods added yet.</p>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setStep(1)}
                className="flex-1 bg-surface-container-highest py-4 rounded-xl font-bold hover:bg-surface-variant transition-colors"
              >
                Back
              </button>
              <button 
                onClick={() => setStep(3)}
                className="flex-[2] kinetic-gradient py-4 rounded-xl font-bold text-on-primary shadow-lg hover:scale-[1.02] transition-transform"
              >
                Next: Preferences
              </button>
            </div>
          </div>
        ) : step === 3 ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">Step 3 of 3</p>
              <h2 className="font-headline text-3xl font-extrabold mb-2">Preferences</h2>
              <p className="text-on-surface-variant text-sm">Any final tweaks before we generate?</p>
            </div>

            <div className="glass-card p-6 rounded-2xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold">Vegetarian Only</h4>
                  <p className="text-xs text-on-surface-variant">Strictly no meat or eggs</p>
                </div>
                <button 
                  onClick={() => setPreferences({...preferences, isVeg: !preferences.isVeg})}
                  className={cn("w-12 h-6 rounded-full transition-colors relative", preferences.isVeg ? "bg-primary" : "bg-surface-container-highest")}
                >
                  <div className={cn("w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform", preferences.isVeg ? "translate-x-6" : "translate-x-0.5")}></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold">Tuesday Veg Only</h4>
                  <p className="text-xs text-on-surface-variant">Respect cultural fasting days</p>
                </div>
                <button 
                  onClick={() => setPreferences({...preferences, isTuesdayVeg: !preferences.isTuesdayVeg})}
                  className={cn("w-12 h-6 rounded-full transition-colors relative", preferences.isTuesdayVeg ? "bg-primary" : "bg-surface-container-highest")}
                >
                  <div className={cn("w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform", preferences.isTuesdayVeg ? "translate-x-6" : "translate-x-0.5")}></div>
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setStep(2)}
                className="flex-1 bg-surface-container-highest py-4 rounded-xl font-bold hover:bg-surface-variant transition-colors"
              >
                Back
              </button>
              <button 
                onClick={generatePlan}
                className="flex-[2] kinetic-gradient py-4 rounded-xl font-bold text-on-primary shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
              >
                <SparklesIcon /> Generate Plan
              </button>
            </div>
          </div>
        ) : step === 4 ? (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                  <Crown className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="text-center">
                  <h3 className="font-headline text-2xl font-bold mb-2">Crafting Your Plan</h3>
                  <p className="text-on-surface-variant">Analyzing macros and matching with your foods...</p>
                </div>
              </div>
            ) : mealPlan ? (
              <>
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <h2 className="font-headline text-3xl font-extrabold">Your Pro Plan</h2>
                    <p className="text-primary font-bold text-sm">100% Personalized</p>
                  </div>
                  <button onClick={savePlan} className="bg-surface-container-highest p-3 rounded-full hover:bg-surface-variant transition-colors text-primary">
                    <Save className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  {renderMeal("Breakfast", mealPlan.breakfast)}
                  {renderMeal("Lunch", mealPlan.lunch)}
                  {renderMeal("Snack", mealPlan.snack)}
                  {renderMeal("Dinner", mealPlan.dinner)}
                  {renderMeal("Bedtime", mealPlan.bedtime)}
                </div>

                <div className="glass-card p-6 rounded-2xl mt-8 border-2 border-primary/20">
                  <h3 className="font-headline font-bold text-center mb-4">Daily Totals vs Target</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-on-surface-variant">Calories</span>
                        <span className="font-bold">{mealPlan.totalCalories} / {macros.calories} kcal</span>
                      </div>
                      <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${Math.min(100, (mealPlan.totalCalories / parseInt(macros.calories)) * 100)}%` }}></div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 pt-2">
                      <div className="text-center">
                        <p className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">Protein</p>
                        <p className="font-bold">{mealPlan.totalProtein}g</p>
                        <p className="text-[10px] text-primary">Target: {macros.protein}g</p>
                      </div>
                      <div className="text-center border-x border-outline-variant/20">
                        <p className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">Carbs</p>
                        <p className="font-bold">{mealPlan.totalCarbs}g</p>
                        <p className="text-[10px] text-secondary">Target: {macros.carbs}g</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">Fats</p>
                        <p className="font-bold">{mealPlan.totalFats}g</p>
                        <p className="text-[10px] text-tertiary">Target: {macros.fats}g</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button 
                    onClick={() => setStep(1)}
                    className="flex-1 bg-surface-container-highest py-4 rounded-xl font-bold hover:bg-surface-variant transition-colors"
                  >
                    Edit Inputs
                  </button>
                  <button 
                    onClick={generatePlan}
                    className="flex-[2] kinetic-gradient py-4 rounded-xl font-bold text-on-primary shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-5 h-5" /> Regenerate
                  </button>
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </main>
    </div>
  );
}

function SparklesIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/>
      <path d="M19 17v4"/>
      <path d="M3 5h4"/>
      <path d="M17 19h4"/>
    </svg>
  );
}
