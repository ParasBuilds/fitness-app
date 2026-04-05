import { Bell, Footprints, Heart, Moon, Droplet, Plus } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export function Home() {
  const { user, profile, updateProfile } = useAuth();
  const [steps, setSteps] = useState(0);
  const [isAddingSleep, setIsAddingSleep] = useState(false);
  const [sleepInput, setSleepInput] = useState("");

  // Hydration Logic
  const hydrationGoal = profile?.weight ? Math.round(profile.weight * 35) : 3000;
  const todayDateStr = new Date().toISOString().split('T')[0];
  
  useEffect(() => {
    if (profile && profile.waterIntakeDate !== todayDateStr) {
      updateProfile({ waterIntake: 0, waterIntakeDate: todayDateStr });
    }
  }, [profile?.waterIntakeDate, todayDateStr, updateProfile]);

  const currentHydration = profile?.waterIntakeDate === todayDateStr ? (profile?.waterIntake || 0) : 0;
  const hydrationPercentage = Math.min(100, (currentHydration / hydrationGoal) * 100);

  const handleAddWater = async () => {
    const newAmount = currentHydration + 250;
    await updateProfile({ waterIntake: newAmount, waterIntakeDate: todayDateStr });
    if (newAmount >= hydrationGoal && currentHydration < hydrationGoal) {
      toast.success("Hydration goal reached! Great job!");
    } else if (newAmount < hydrationGoal && newAmount > 0 && newAmount % 1000 === 0) {
      toast.info(`You've drank ${newAmount / 1000}L so far. Keep it up!`);
    }
  };

  // Sleep Logic
  const todaySleep = profile?.sleepLogs?.find(log => log.date === todayDateStr)?.hours || 0;

  const handleAddSleep = async () => {
    const hours = parseFloat(sleepInput);
    if (isNaN(hours) || hours <= 0 || hours > 24) {
      toast.error("Please enter a valid number of hours.");
      return;
    }
    
    const newLogs = [...(profile?.sleepLogs || [])];
    const existingIdx = newLogs.findIndex(log => log.date === todayDateStr);
    if (existingIdx >= 0) {
      newLogs[existingIdx].hours = hours;
    } else {
      newLogs.push({ date: todayDateStr, hours });
    }
    
    await updateProfile({ sleepLogs: newLogs });
    setIsAddingSleep(false);
    setSleepInput("");
    
    if (hours < 6) {
      toast.warning("You got less than 6 hours of sleep. Try to rest more today.");
    } else if (hours >= 7 && hours <= 9) {
      toast.success("Optimal sleep duration! You should feel great today.");
    }
  };
  
  // Simulate step counting
  useEffect(() => {
    const interval = setInterval(() => {
      setSteps(prev => prev + Math.floor(Math.random() * 5));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const maintenanceCalories = profile?.maintenanceCalories || 2500;
  const goalMultiplier = profile?.goal === "Fat Loss" ? 0.8 : profile?.goal === "Muscle Gain" ? 1.1 : 1;
  const targetCalories = Math.round(maintenanceCalories * goalMultiplier);
  
  // Simulated consumed calories
  const consumedCalories = 1200;
  const remainingCalories = targetCalories - consumedCalories;
  
  const caloriePercentage = Math.min(100, (consumedCalories / targetCalories) * 100);
  const strokeDashoffset = 691 - (691 * caloriePercentage) / 100;

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative overflow-hidden">
      {/* TopAppBar */}
      <header className="fixed top-0 z-50 w-full bg-transparent backdrop-blur-xl flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-3">
          <Link to="/profile" className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary transition-colors">
            <img
              alt="User Profile"
              className="w-full h-full object-cover"
              src={user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuBtEOYWQ_BsQCKH3f54bkgJeWJQweVWgHQcbHHQJgdTD7ZAPo55vxOgJCY6L5zWcPGBWYZBPd1QNtzKb20TMw_CgXbOM-SJTcgUBjzuPPu_cTbwWDldzMqX8aXUVHrZnHKq6qh-CPc3mizBGNyO6WMzi2lnfu8jCmKhJ0i8INICilLX0DiNU1l9_uYMDWSFVYK4k5DQB-TDEUOwvyizkwAkzlZNy2M4ddWq2lXe4ixGeIh1d_bw2b41JT2VofPzC38pCuEl54GHLjs"}
            />
          </Link>
          {profile?.currentStreak && profile.currentStreak > 0 && (
            <div className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
              🔥 {profile.currentStreak}
            </div>
          )}
        </div>
        <h1 className="text-xl font-black text-teal-400 tracking-widest uppercase font-headline">
          Equilibrium
        </h1>
        <button className="w-10 h-10 flex items-center justify-center text-on-surface hover:text-teal-300 transition-colors duration-300">
          <Bell className="w-6 h-6" />
        </button>
      </header>

      <main className="pt-24 pb-32 px-6 max-w-2xl mx-auto space-y-10 relative z-10">
        {/* Welcome Section */}
        <section className="space-y-1">
          <p className="text-on-surface-variant font-label text-sm tracking-wide opacity-80 uppercase">
            Daily Overview
          </p>
          <h2 className="text-4xl font-extrabold font-headline tracking-tight text-on-surface">
            Hello, {user?.displayName?.split(' ')[0] || 'Athlete'}
          </h2>
        </section>

        {/* Primary Focus: Calorie Ring */}
        <section className="relative flex flex-col items-center justify-center py-4">
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <defs>
                <linearGradient
                  id="cyanGradient"
                  x1="0%"
                  x2="100%"
                  y1="0%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#57f1db"></stop>
                  <stop offset="100%" stopColor="#5de6ff"></stop>
                </linearGradient>
              </defs>
              <circle
                className="stroke-surface-container-highest"
                cx="128"
                cy="128"
                fill="transparent"
                r="110"
                strokeWidth="12"
              ></circle>
              <circle
                className="stroke-[url(#cyanGradient)] drop-shadow-[0_0_8px_rgba(87,241,219,0.4)] transition-all duration-1000 ease-out"
                cx="128"
                cy="128"
                fill="transparent"
                r="110"
                strokeDasharray="691"
                strokeDashoffset={strokeDashoffset}
                strokeWidth="12"
                strokeLinecap="round"
              ></circle>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-5xl font-black font-headline tracking-tighter text-on-surface">
                {remainingCalories}
              </span>
              <span className="text-xs font-bold tracking-[0.2em] text-on-surface-variant uppercase mt-1">
                kcal left
              </span>
            </div>
          </div>

          {/* Macronutrients */}
          <div className="w-full grid grid-cols-3 gap-4 mt-8">
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                Protein
              </span>
              <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[70%] rounded-full"></div>
              </div>
              <span className="text-xs font-semibold text-on-surface">
                142/180g
              </span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                Carbs
              </span>
              <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[45%] rounded-full"></div>
              </div>
              <span className="text-xs font-semibold text-on-surface">
                110/250g
              </span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                Fats
              </span>
              <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div className="h-full bg-tertiary w-[60%] rounded-full"></div>
              </div>
              <span className="text-xs font-semibold text-on-surface">
                52/80g
              </span>
            </div>
          </div>
        </section>

        {/* Stats Grid (Bento Style) */}
        <section className="grid grid-cols-2 gap-4">
          {/* Step Counter (Double width-ish) */}
          <div className="col-span-2 glass-card rounded-2xl p-6 flex items-center justify-between ambient-glow">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.15em]">
                Daily Movement
              </p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold font-headline">{steps.toLocaleString()}</h3>
                <span className="text-sm text-on-surface-variant">
                  / 10k steps
                </span>
              </div>
              <p className="text-xs text-primary font-bold mt-1">
                🔥 {Math.round(steps * 0.04)} kcal burned
              </p>
            </div>
            <div className="relative w-16 h-16">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  className="stroke-surface-container-highest"
                  cx="32"
                  cy="32"
                  fill="transparent"
                  r="28"
                  strokeWidth="4"
                ></circle>
                <circle
                  className="stroke-[url(#cyanGradient)] drop-shadow-[0_0_8px_rgba(87,241,219,0.4)] transition-all duration-1000"
                  cx="32"
                  cy="32"
                  fill="transparent"
                  r="28"
                  strokeDasharray="175.9"
                  strokeDashoffset={175.9 - (175.9 * Math.min(100, (steps / 10000) * 100)) / 100}
                  strokeWidth="4"
                  strokeLinecap="round"
                ></circle>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Footprints className="text-primary w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Heart Rate */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Heart className="text-primary w-6 h-6" />
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                Heart Rate
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-headline">72</span>
                <span className="text-xs text-on-surface-variant font-medium">
                  BPM
                </span>
              </div>
            </div>
          </div>

          {/* Sleep */}
          <div 
            className="glass-card rounded-2xl p-5 space-y-4 cursor-pointer hover:bg-surface-container-highest transition-colors"
            onClick={() => setIsAddingSleep(true)}
          >
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
              <Moon className="text-secondary w-6 h-6" />
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                Deep Sleep
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-headline">{todaySleep > 0 ? todaySleep : "--"}</span>
                <span className="text-xs text-on-surface-variant font-medium">
                  HRS
                </span>
              </div>
            </div>
          </div>

          {/* Hydration */}
          <div 
            className="col-span-2 glass-card rounded-2xl p-6 flex items-center gap-6 cursor-pointer hover:bg-surface-container-highest transition-colors relative overflow-hidden"
            onClick={handleAddWater}
          >
            <div className="w-12 h-12 rounded-full kinetic-gradient flex items-center justify-center shadow-lg shadow-primary/20 shrink-0 z-10">
              <Droplet className="text-on-primary w-6 h-6" />
            </div>
            <div className="flex-1 space-y-2 z-10">
              <div className="flex justify-between items-end">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                  Hydration
                </p>
                <span className="text-xs font-bold text-primary">
                  {(currentHydration / 1000).toFixed(1)}L / {(hydrationGoal / 1000).toFixed(1)}L
                </span>
              </div>
              <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div 
                  className="h-full kinetic-gradient rounded-full transition-all duration-500"
                  style={{ width: `${hydrationPercentage}%` }}
                ></div>
              </div>
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Plus className="w-4 h-4 text-primary" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Add Sleep Modal */}
      {isAddingSleep && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-surface-container w-full max-w-sm rounded-[32px] p-6 shadow-2xl border border-outline-variant/20">
            <h3 className="font-headline text-2xl font-bold mb-4">Log Sleep</h3>
            <p className="text-sm text-on-surface-variant mb-4">How many hours did you sleep last night?</p>
            <input 
              type="number" 
              step="0.5"
              value={sleepInput}
              onChange={(e) => setSleepInput(e.target.value)}
              placeholder="e.g., 7.5"
              className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 text-on-surface focus:ring-1 focus:ring-primary outline-none mb-6 text-center text-2xl font-bold"
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setIsAddingSleep(false)}
                className="flex-1 py-3 rounded-xl border border-outline-variant/30 font-bold hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddSleep}
                className="flex-1 py-3 rounded-xl kinetic-gradient text-on-primary font-bold shadow-lg hover:scale-105 transition-transform"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decorative Activity Blob */}
      <div className="fixed top-1/2 left-[-10%] w-64 h-64 bg-primary/5 blur-[100px] rounded-full z-0 pointer-events-none"></div>
      <div className="fixed bottom-1/4 right-[-10%] w-80 h-80 bg-secondary/5 blur-[120px] rounded-full z-0 pointer-events-none"></div>

      <BottomNav />
    </div>
  );
}
