import { ArrowLeft, Edit2, Play, MoreVertical, SlidersHorizontal, Lock, Crown, Dumbbell, Flame, X, CheckCircle2, Timer, Plus, Trash2, History } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "../lib/utils";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, getDocs } from "firebase/firestore";

type Exercise = {
  name: string;
  sets: number;
  reps: number;
  rest: number;
  image?: string;
};

type WorkoutPlan = {
  name: string;
  exercises: Exercise[];
};

const predefinedPlans: Record<string, Exercise[]> = {
  "Push/Pull/Legs (Beginner)": [
    { name: "Barbell Deadlift", sets: 3, reps: 5, rest: 180, image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCzK8Kw7yvlMn5E431bMbDLIzblbGrxJHWIptTWDGOjGnqFO3dlRAn73u4gZsgRXnMWhMOfqvHa6RYS0BU-YZA_xhHW20Mj4lUAZW1MCVg38jWqkmg3KtSofEtB3secEgUTozCn0kqU1eC5PcD0a1TuXsdeLStCgEBnDUP88MMmEBtLlGm4aga4ywyzIpan-P_7KwaryPpDR1Hdkhtm4YP9485VO0eyFdWnohi4kKidnXtemZYcqK2pi1Op9K5Oa8F7-I_9LfUpmNU" },
    { name: "Lat Pulldown", sets: 3, reps: 10, rest: 90, image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDDdfQ36O6MbbrsYaalI2lawyL7GFN0eacDNWI0mos_ibMlCZMbY9v8ZGn4hxFOizGchHDkaO6W3CNn0nObFwio5Gp_76KDnqrtjanIT15o0V6HrbInm3trgeZrYOFggfP5A0Cmuq8IZgz_UbtBFZngCP4nAFYXkk1rEwOZ-YEkNrisWvm3e0gm6H7kYS5kSD83pqQdNLnHx-3jWv93Jr0ukwv4rmIILxpDfud6HcECkHAM_wy5W4OWAqXMcKeI5mtqUWv3MeI7ubI" },
    { name: "Barbell Row", sets: 3, reps: 8, rest: 120, image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBcYN9Wo4uXdPJqxDy3BNpq2EPVewA0CCrrxafNt7t1UnpLrRzk9dsBWJ7N-XJoIkRa854TlR-Nb9PANySXG716TQh0JCNK7NLqwCzJtb58zyKPSzEEnznH_ZK1MNaMZulpx1-sKDlLMeR0i5AzShjTJxfrzbgnaUbgzgyCJNcc0KEib-UOMhHs0npZGANcfpbSbBoLi0b_BWlZEHT4swFYCBGmBOVquK0sfFO6UzD1S58fa5-NI6Qa4ADXebSlGkCOh4sk8DJefq4" },
    { name: "Face Pulls", sets: 3, reps: 15, rest: 60 },
    { name: "Dumbbell Bicep Curls", sets: 3, reps: 12, rest: 60 }
  ],
  "Full Body (3 Days)": [
    { name: "Barbell Squats", sets: 3, reps: 8, rest: 120 },
    { name: "Flat Bench Press", sets: 3, reps: 8, rest: 120 },
    { name: "Bent Over Rows", sets: 3, reps: 8, rest: 120 },
    { name: "Overhead Dumbbell Press", sets: 3, reps: 10, rest: 90 },
    { name: "Romanian Deadlifts", sets: 3, reps: 10, rest: 90 }
  ],
  "Upper/Lower Split": [
    { name: "Incline Bench Press", sets: 4, reps: 8, rest: 120 },
    { name: "Pull-Ups", sets: 3, reps: 8, rest: 120 },
    { name: "Seated Cable Rows", sets: 3, reps: 10, rest: 90 },
    { name: "Lateral Raises", sets: 4, reps: 15, rest: 60 },
    { name: "Tricep Pushdowns", sets: 3, reps: 12, rest: 60 }
  ],
  "Advanced Hypertrophy (S-Tier)": [
    { name: "Incline Dumbbell Press", sets: 4, reps: 10, rest: 90 },
    { name: "Cable Crossovers", sets: 4, reps: 15, rest: 60 },
    { name: "Machine Preacher Curls", sets: 4, reps: 12, rest: 60 },
    { name: "Overhead Tricep Extension", sets: 4, reps: 12, rest: 60 },
    { name: "Lateral Raises", sets: 5, reps: 15, rest: 45 }
  ],
  "Elite Powerbuilding (S-Tier)": [
    { name: "Heavy Back Squat", sets: 5, reps: 3, rest: 180 },
    { name: "Heavy Bench Press", sets: 5, reps: 3, rest: 180 },
    { name: "Conventional Deadlift", sets: 1, reps: 5, rest: 240 },
    { name: "Leg Press", sets: 4, reps: 10, rest: 120 },
    { name: "Weighted Dips", sets: 3, reps: 8, rest: 120 }
  ],
  "Shred Protocol (S-Tier)": [
    { name: "Kettlebell Swings", sets: 4, reps: 20, rest: 45 },
    { name: "Burpees", sets: 4, reps: 15, rest: 45 },
    { name: "Box Jumps", sets: 4, reps: 12, rest: 45 },
    { name: "Battle Ropes", sets: 4, reps: 30, rest: 45 },
    { name: "Mountain Climbers", sets: 4, reps: 40, rest: 45 }
  ]
};

export function Workout() {
  const navigate = useNavigate();
  const { user, profile, updateProfile } = useAuth();
  const isPro = profile?.subscription === "pro" || profile?.subscription === "premium" || profile?.subscription === "diamond";

  const [isEditingPlan, setIsEditingPlan] = useState(false);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [isWorkingOut, setIsWorkingOut] = useState(false);
  const [workoutTime, setWorkoutTime] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState(profile?.selectedPlan || "Push/Pull/Legs (Beginner)");
  const [completedSets, setCompletedSets] = useState<Record<string, boolean>>({});
  const [showHistory, setShowHistory] = useState(false);
  const [workoutHistory, setWorkoutHistory] = useState<any[]>([]);

  useEffect(() => {
    if (profile?.selectedPlan && profile.selectedPlan !== selectedPlan) {
      setSelectedPlan(profile.selectedPlan);
    }
  }, [profile?.selectedPlan]);

  const handlePlanSelect = async (plan: string) => {
    setSelectedPlan(plan);
    setIsEditingPlan(false);
    if (user) {
      await updateProfile({ selectedPlan: plan });
    }
  };

  const [customPlans, setCustomPlans] = useState<WorkoutPlan[]>(() => {
    const saved = localStorage.getItem('customWorkoutPlans');
    return saved ? JSON.parse(saved) : [];
  });
  const [newPlanName, setNewPlanName] = useState("");
  const [newPlanExercises, setNewPlanExercises] = useState<Exercise[]>([]);

  useEffect(() => {
    localStorage.setItem('customWorkoutPlans', JSON.stringify(customPlans));
  }, [customPlans]);

  const currentExercises = customPlans.find(p => p.name === selectedPlan)?.exercises || predefinedPlans[selectedPlan] || predefinedPlans["Push/Pull/Legs (Beginner)"];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWorkingOut) {
      interval = setInterval(() => {
        setWorkoutTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkingOut]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const toggleSet = (exerciseIdx: number, setIdx: number) => {
    const key = `${exerciseIdx}-${setIdx}`;
    setCompletedSets(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFinishWorkout = async () => {
    if (!user) {
      toast.error("You must be logged in to save workouts.");
      setIsWorkingOut(false);
      setWorkoutTime(0);
      return;
    }

    try {
      const historyRef = collection(db, "users", user.uid, "workoutHistory");
      await addDoc(historyRef, {
        planName: selectedPlan,
        duration: workoutTime,
        exercises: currentExercises,
        completedSets,
        date: new Date().toISOString(),
        createdAt: serverTimestamp()
      });

      // Calculate Streak
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      let newStreak = profile?.currentStreak || 0;
      let newBestStreak = profile?.bestStreak || 0;
      let newTotalWorkouts = (profile?.totalWorkouts || 0) + 1;
      
      if (profile?.lastWorkoutDate) {
        const lastWorkout = new Date(profile.lastWorkoutDate);
        lastWorkout.setHours(0, 0, 0, 0);
        
        const diffTime = today.getTime() - lastWorkout.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays === 0) {
          // Already worked out today, streak remains same
        } else if (diffDays === 1) {
          // Worked out yesterday
          newStreak += 1;
        } else if (diffDays > 1) {
          // Check if the days between were rest days
          let allRestDays = true;
          const schedule = getWeeklySchedule(selectedPlan);
          
          for (let i = 1; i < diffDays; i++) {
            const checkDate = new Date(lastWorkout);
            checkDate.setDate(checkDate.getDate() + i);
            const dayOfWeek = checkDate.getDay();
            if (!schedule[dayOfWeek].isRest) {
              allRestDays = false;
              break;
            }
          }
          
          if (allRestDays) {
            newStreak += 1;
          } else {
            newStreak = 1; // Streak broken
          }
        }
      } else {
        // First workout
        newStreak = 1;
      }

      if (newStreak > newBestStreak) {
        newBestStreak = newStreak;
      }

      await updateProfile({
        currentStreak: newStreak,
        bestStreak: newBestStreak,
        totalWorkouts: newTotalWorkouts,
        lastWorkoutDate: new Date().toISOString()
      });

      toast.success("Workout saved to history! 🔥 Streak updated.");
    } catch (error) {
      console.error("Error saving workout:", error);
      toast.error("Failed to save workout.");
    } finally {
      setIsWorkingOut(false);
      setWorkoutTime(0);
    }
  };

  const fetchHistory = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, "users", user.uid, "workoutHistory"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const history = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setWorkoutHistory(history);
    } catch (error) {
      console.error("Error fetching history:", error);
    }
  };

  useEffect(() => {
    if (showHistory) {
      fetchHistory();
    }
  }, [showHistory, user]);

  const getWeeklySchedule = (plan: string) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    let schedule = [];
    if (plan.includes("Push/Pull/Legs")) {
      schedule = ["Rest", "Push", "Pull", "Legs", "Push", "Pull", "Legs"]; // Sun-Sat
    } else if (plan.includes("Full Body")) {
      schedule = ["Rest", "Full Body", "Rest", "Full Body", "Rest", "Full Body", "Rest"];
    } else if (plan.includes("Upper/Lower")) {
      schedule = ["Rest", "Upper", "Lower", "Rest", "Upper", "Lower", "Rest"];
    } else if (plan.includes("Advanced Hypertrophy")) {
      schedule = ["Rest", "Chest/Back", "Legs", "Arms/Shoulders", "Rest", "Chest/Back", "Legs"];
    } else if (plan.includes("Elite Powerbuilding")) {
      schedule = ["Rest", "Squat", "Bench", "Deadlift", "Rest", "Accessories", "Rest"];
    } else if (plan.includes("Shred Protocol")) {
      schedule = ["Rest", "HIIT", "Cardio", "HIIT", "Cardio", "HIIT", "Active Recovery"];
    } else {
      schedule = ["Rest", "Workout", "Workout", "Rest", "Workout", "Workout", "Rest"];
    }

    return days.map((day, index) => ({
      name: schedule[index],
      day: day.substring(0, 3),
      fullDay: day,
      active: index === today,
      isRest: schedule[index] === "Rest"
    }));
  };

  const weeklySchedule = getWeeklySchedule(selectedPlan);
  const todayWorkout = weeklySchedule.find(s => s.active);

  const freePlans = [
    "Push/Pull/Legs (Beginner)",
    "Full Body (3 Days)",
    "Upper/Lower Split"
  ];

  const proPlans = [
    "Advanced Hypertrophy (S-Tier)",
    "Elite Powerbuilding (S-Tier)",
    "Shred Protocol (S-Tier)"
  ];

  if (isWorkingOut) {
    return (
      <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative overflow-hidden flex flex-col">
        <header className="fixed top-0 z-50 w-full bg-surface-container-highest/80 backdrop-blur-xl flex justify-between items-center px-6 py-4 border-b border-outline-variant/20">
          <div className="flex items-center gap-3 text-primary">
            <Timer className="w-6 h-6 animate-pulse" />
            <span className="font-headline text-2xl font-black tracking-widest">{formatTime(workoutTime)}</span>
          </div>
          <button 
            onClick={handleFinishWorkout}
            className="bg-error/20 text-error px-4 py-2 rounded-full font-bold text-sm hover:bg-error/30 transition-colors"
          >
            Finish
          </button>
        </header>
        
        <main className="flex-grow pt-24 pb-10 px-6 max-w-2xl mx-auto w-full space-y-6 relative z-10">
          <div className="text-center mb-8">
            <h2 className="font-headline text-3xl font-extrabold text-on-surface">Active Workout</h2>
            <p className="text-on-surface-variant">{selectedPlan} - {todayWorkout?.name}</p>
          </div>

          {currentExercises.map((exercise, idx) => (
            <div key={idx} className="glass-card rounded-[24px] p-5 space-y-4 border border-primary/20">
              <h3 className="font-headline font-bold text-lg">{exercise.name}</h3>
              <div className="space-y-2">
                {Array.from({ length: exercise.sets }).map((_, setIdx) => (
                  <div key={setIdx} className="flex items-center justify-between bg-surface-container-lowest p-3 rounded-xl">
                    <span className="text-sm font-bold text-on-surface-variant">Set {setIdx + 1}</span>
                    <span className="text-sm font-medium">{exercise.reps} Reps</span>
                    <button 
                      onClick={() => toggleSet(idx, setIdx)}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors",
                        completedSets[`${idx}-${setIdx}`] 
                          ? "bg-primary border-primary text-on-primary" 
                          : "border-outline-variant text-transparent hover:border-primary hover:text-primary"
                      )}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative overflow-hidden">
      {/* TopAppBar */}
      <header className="fixed top-0 z-50 w-full bg-transparent backdrop-blur-xl flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container-highest hover:bg-surface-variant transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-on-surface" />
          </button>
          <h1 className="font-headline text-on-surface font-bold tracking-tight text-xl">
            Training Plan
          </h1>
        </div>
        <div className="flex items-center">
          <Link to="/profile" className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary transition-colors">
            <img
              alt="user profile picture"
              className="w-full h-full object-cover"
              src={user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuB7t7TQBwHif-kW7qctfhYFTNSwJDULMvSrGjfuUCMk3fPWghlGebk9iNJZQsPmD8IOTOnjPPS_RUGjgR1Zl07tOB7ssL0C4tfOYXpeni-qmxIKs_0rXKHq3npjjah7VcNpW_J9-g3-7ZAz04pYe2UKcIT0BZTWO_mdN1aoPV5ytcz557Sq2WPHJdUMhndB6IviGj9INXaG1LtPzmD22D6SLEWzrMtrXUyz4sOndAcFZzk2C_OkqB5BoYnKetFHWcy9oXa6RvmIsEk"}
            />
          </Link>
        </div>
      </header>

      <main className="pt-24 pb-32 px-6 max-w-2xl mx-auto min-h-screen relative z-10">
        {/* Training Split Header */}
        <section className="mb-10">
          <div className="flex justify-between items-end mb-6">
            <div>
              <p className="font-label text-on-surface-variant text-sm tracking-widest uppercase mb-1">
                Current Focus
              </p>
              <h2 className="font-headline text-4xl font-extrabold text-on-surface">
                {selectedPlan}
              </h2>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowHistory(true)}
                className="font-label text-on-surface-variant text-sm font-semibold hover:text-primary transition-colors flex items-center gap-1 mb-1"
              >
                <History className="w-4 h-4" /> History
              </button>
              <button 
                onClick={() => setIsEditingPlan(true)}
                className="font-label text-primary text-sm font-semibold hover:opacity-80 transition-opacity flex items-center gap-1 mb-1"
              >
                Edit Plan <Edit2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekly Schedule Grid */}
          <div className="grid grid-cols-7 gap-2">
            {weeklySchedule.map((split, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "h-20 rounded-2xl flex flex-col items-center justify-center transition-all",
                  split.active 
                    ? "kinetic-gradient shadow-[0_0_20px_rgba(87,241,219,0.3)] scale-105 z-10" 
                    : split.isRest
                      ? "bg-surface-container-lowest opacity-50"
                      : "bg-surface-container-low"
                )}
              >
                <span className={cn(
                  "font-headline font-bold text-xs text-center px-1 leading-tight", 
                  split.active ? "text-on-primary" : split.isRest ? "text-on-surface-variant" : "text-on-surface"
                )}>
                  {split.name}
                </span>
                <span className={cn(
                  "font-label text-[9px] uppercase tracking-tighter mt-1", 
                  split.active ? "text-on-primary/80" : "text-on-surface-variant"
                )}>
                  {split.day}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Exercises List */}
        <section className="space-y-4 mb-12">
          <div className="flex items-center justify-between px-2 mb-4">
            <h3 className="font-headline text-lg font-bold">
              Exercises{" "}
              <span className="text-on-surface-variant font-medium ml-2 text-sm">
                ({currentExercises.length})
              </span>
            </h3>
            <SlidersHorizontal className="w-5 h-5 text-on-surface-variant" />
          </div>

          {currentExercises.map((exercise, idx) => (
            <div key={idx} className="rounded-[24px] bg-surface-container-low border-[1.5px] border-primary/10 p-5 flex items-center gap-5 shadow-[0_0_40px_rgba(87,241,219,0.08)]">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-surface-container-highest shrink-0 flex items-center justify-center">
                {exercise.image ? (
                  <img
                    alt={exercise.name}
                    className="w-full h-full object-cover opacity-60"
                    src={exercise.image}
                  />
                ) : (
                  <Dumbbell className="w-8 h-8 text-primary/50" />
                )}
              </div>
              <div className="flex-grow">
                <h4 className="font-headline font-bold text-on-surface text-lg">
                  {exercise.name}
                </h4>
                <div className="flex gap-4 mt-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-label text-on-surface-variant uppercase tracking-widest">
                      Sets
                    </span>
                    <span className="font-headline font-bold text-primary">{exercise.sets}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-label text-on-surface-variant uppercase tracking-widest">
                      Reps
                    </span>
                    <span className="font-headline font-bold text-on-surface">{exercise.reps}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-label text-on-surface-variant uppercase tracking-widest">
                      Rest
                    </span>
                    <span className="font-headline font-bold text-on-surface">
                      {exercise.rest}s
                    </span>
                  </div>
                </div>
              </div>
              <button className="w-10 h-10 flex items-center justify-center text-on-surface-variant">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          ))}
        </section>

        {/* Premium Workouts Section */}
        <section>
          <div className="flex items-center justify-between px-2 mb-4">
            <h3 className="font-headline text-lg font-bold flex items-center gap-2">
              <Crown className="w-5 h-5 text-yellow-400" />
              Pro Workouts
            </h3>
          </div>
          
          <div className={cn(
            "rounded-[24px] p-6 relative overflow-hidden",
            isPro ? "bg-surface-container-low border border-primary/20" : "bg-surface-container-highest/50 border border-outline-variant/10"
          )}>
            {!isPro && (
              <div className="absolute inset-0 z-10 backdrop-blur-sm bg-background/40 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center mb-4">
                  <Lock className="w-6 h-6 text-on-surface-variant" />
                </div>
                <h4 className="font-headline font-bold text-lg mb-2">Unlock Pro Workouts</h4>
                <p className="text-sm text-on-surface-variant mb-4">Get access to highly accurate, AI-tailored workout plans.</p>
                <button onClick={() => navigate('/profile')} className="kinetic-gradient text-on-primary font-bold py-2 px-6 rounded-full text-sm shadow-[0_0_15px_rgba(87,241,219,0.3)]">
                  Upgrade to Pro for ₹69/mo
                </button>
              </div>
            )}
            
            <div className={cn("space-y-4", !isPro && "opacity-30 pointer-events-none blur-[2px]")}>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                  <Dumbbell className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h4 className="font-headline font-bold text-on-surface">Hypertrophy Masterclass</h4>
                  <p className="text-xs text-on-surface-variant mt-1">8-week specialized program</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
                  <Flame className="w-8 h-8 text-secondary" />
                </div>
                <div>
                  <h4 className="font-headline font-bold text-on-surface">Shred Protocol</h4>
                  <p className="text-xs text-on-surface-variant mt-1">High-intensity fat loss</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Floating Action Button */}
        <div className="fixed bottom-32 right-6 left-6 flex justify-center pointer-events-none z-50">
          <button 
            onClick={() => {
              setIsWorkingOut(true);
              setCompletedSets({});
            }}
            className="pointer-events-auto kinetic-gradient px-12 py-5 rounded-full shadow-[0_12px_40px_rgba(87,241,219,0.3)] flex items-center gap-3 transition-transform active:scale-95"
          >
            <Play className="w-6 h-6 text-on-primary fill-on-primary" />
            <span className="font-headline font-extrabold text-on-primary tracking-tight uppercase text-lg">
              Start Workout
            </span>
          </button>
        </div>
      </main>

      {/* Edit Plan Modal */}
      {isEditingPlan && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center p-4">
          <div className="bg-surface-container w-full max-w-md rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-outline-variant/20 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline text-2xl font-bold">Select Plan</h3>
              <button onClick={() => setIsEditingPlan(false)} className="p-2 bg-surface-container-highest rounded-full hover:bg-surface-variant">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest mb-3">Standard Plans</h4>
                <div className="space-y-2">
                  {freePlans.map(plan => (
                    <button
                      key={plan}
                      onClick={() => handlePlanSelect(plan)}
                      className={cn(
                        "w-full text-left p-4 rounded-xl border transition-colors flex justify-between items-center",
                        selectedPlan === plan ? "bg-primary/10 border-primary text-primary" : "bg-surface-container-lowest border-transparent hover:bg-surface-container-highest"
                      )}
                    >
                      <span className="font-bold">{plan}</span>
                      {selectedPlan === plan && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-yellow-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Crown className="w-4 h-4" /> S-Tier Plans
                </h4>
                <div className="space-y-2">
                  {proPlans.map(plan => (
                    <button
                      key={plan}
                      onClick={() => {
                        if (isPro) {
                          handlePlanSelect(plan);
                        } else {
                          navigate('/profile');
                        }
                      }}
                      className={cn(
                        "w-full text-left p-4 rounded-xl border transition-colors flex justify-between items-center relative overflow-hidden",
                        selectedPlan === plan ? "bg-primary/10 border-primary text-primary" : "bg-surface-container-lowest border-transparent hover:bg-surface-container-highest",
                        !isPro && "opacity-70"
                      )}
                    >
                      <span className="font-bold">{plan}</span>
                      {!isPro ? (
                        <Lock className="w-4 h-4 text-on-surface-variant" />
                      ) : (
                        selectedPlan === plan && <CheckCircle2 className="w-5 h-5" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Plans Section */}
              {customPlans.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest mb-3">Custom Plans</h4>
                  <div className="space-y-2">
                    {customPlans.map(plan => (
                      <button
                        key={plan.name}
                        onClick={() => handlePlanSelect(plan.name)}
                        className={cn(
                          "w-full text-left p-4 rounded-xl border transition-colors flex justify-between items-center",
                          selectedPlan === plan.name ? "bg-primary/10 border-primary text-primary" : "bg-surface-container-lowest border-transparent hover:bg-surface-container-highest"
                        )}
                      >
                        <span className="font-bold">{plan.name}</span>
                        {selectedPlan === plan.name && <CheckCircle2 className="w-5 h-5" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button 
                onClick={() => {
                  setIsEditingPlan(false);
                  setIsCreatingPlan(true);
                  setNewPlanName("");
                  setNewPlanExercises([]);
                }}
                className="w-full py-4 rounded-xl border-2 border-dashed border-primary/30 text-primary font-bold flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors"
              >
                <Plus className="w-5 h-5" /> Create Custom Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Plan Modal */}
      {isCreatingPlan && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center p-4">
          <div className="bg-surface-container w-full max-w-md rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-outline-variant/20 max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline text-2xl font-bold">Create Plan</h3>
              <button onClick={() => setIsCreatingPlan(false)} className="p-2 bg-surface-container-highest rounded-full hover:bg-surface-variant">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6 flex-grow">
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">Plan Name</label>
                <input 
                  type="text" 
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  placeholder="e.g., My Leg Day"
                  className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 text-on-surface focus:ring-1 focus:ring-primary outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-widest">Exercises</label>
                  <button 
                    onClick={() => setNewPlanExercises([...newPlanExercises, { name: "", sets: 3, reps: 10, rest: 60 }])}
                    className="text-primary text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                </div>
                
                <div className="space-y-3">
                  {newPlanExercises.length === 0 ? (
                    <p className="text-sm text-on-surface-variant text-center py-4 bg-surface-container-lowest rounded-xl border border-dashed border-outline-variant/30">No exercises added yet.</p>
                  ) : (
                    newPlanExercises.map((ex, idx) => (
                      <div key={idx} className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/20 space-y-3 relative">
                        <button 
                          onClick={() => setNewPlanExercises(newPlanExercises.filter((_, i) => i !== idx))}
                          className="absolute top-3 right-3 text-error/70 hover:text-error"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div>
                          <input 
                            type="text" 
                            value={ex.name}
                            onChange={(e) => {
                              const updated = [...newPlanExercises];
                              updated[idx].name = e.target.value;
                              setNewPlanExercises(updated);
                            }}
                            placeholder="Exercise Name"
                            className="w-full bg-transparent border-b border-outline-variant/30 pb-1 text-on-surface focus:border-primary outline-none font-bold"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[10px] text-on-surface-variant uppercase mb-1">Sets</label>
                            <input type="number" value={ex.sets} onChange={(e) => { const u = [...newPlanExercises]; u[idx].sets = Number(e.target.value); setNewPlanExercises(u); }} className="w-full bg-surface-container p-2 rounded-lg text-center outline-none focus:ring-1 focus:ring-primary" />
                          </div>
                          <div>
                            <label className="block text-[10px] text-on-surface-variant uppercase mb-1">Reps</label>
                            <input type="number" value={ex.reps} onChange={(e) => { const u = [...newPlanExercises]; u[idx].reps = Number(e.target.value); setNewPlanExercises(u); }} className="w-full bg-surface-container p-2 rounded-lg text-center outline-none focus:ring-1 focus:ring-primary" />
                          </div>
                          <div>
                            <label className="block text-[10px] text-on-surface-variant uppercase mb-1">Rest (s)</label>
                            <input type="number" value={ex.rest} onChange={(e) => { const u = [...newPlanExercises]; u[idx].rest = Number(e.target.value); setNewPlanExercises(u); }} className="w-full bg-surface-container p-2 rounded-lg text-center outline-none focus:ring-1 focus:ring-primary" />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-outline-variant/20">
              <button 
                onClick={() => {
                  if (!newPlanName.trim()) {
                    toast.error("Please enter a plan name");
                    return;
                  }
                  if (newPlanExercises.length === 0) {
                    toast.error("Please add at least one exercise");
                    return;
                  }
                  if (newPlanExercises.some(e => !e.name.trim())) {
                    toast.error("All exercises must have a name");
                    return;
                  }
                  const newPlan = { name: newPlanName, exercises: newPlanExercises };
                  setCustomPlans([...customPlans, newPlan]);
                  setSelectedPlan(newPlanName);
                  setIsCreatingPlan(false);
                  toast.success("Custom plan saved!");
                }}
                className="w-full kinetic-gradient text-on-primary font-bold py-4 rounded-xl shadow-lg hover:scale-[1.02] transition-transform"
              >
                Save Custom Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center p-4">
          <div className="bg-surface-container w-full max-w-md rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-outline-variant/20 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline text-2xl font-bold">Workout History</h3>
              <button onClick={() => setShowHistory(false)} className="p-2 bg-surface-container-highest rounded-full hover:bg-surface-variant">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {workoutHistory.length === 0 ? (
                <p className="text-center text-on-surface-variant py-8">No workouts completed yet.</p>
              ) : (
                workoutHistory.map((session) => (
                  <div key={session.id} className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/20">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-on-surface">{session.planName}</h4>
                      <span className="text-xs text-on-surface-variant">
                        {new Date(session.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm text-on-surface-variant">
                      <span className="flex items-center gap-1"><Timer className="w-4 h-4" /> {formatTime(session.duration)}</span>
                      <span className="flex items-center gap-1"><Dumbbell className="w-4 h-4" /> {session.exercises?.length || 0} exercises</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Decorative Atmosphere */}
      <div className="fixed top-1/4 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-[120px] z-0 pointer-events-none"></div>
      <div className="fixed bottom-1/4 -left-24 w-80 h-80 bg-secondary/5 rounded-full blur-[150px] z-0 pointer-events-none"></div>

      <BottomNav />
    </div>
  );
}
