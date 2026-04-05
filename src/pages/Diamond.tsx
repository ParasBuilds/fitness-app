import { ArrowLeft, Gem, Lock, Crown, Dumbbell, Flame } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "../lib/utils";

const olympiaWinners = [
  {
    name: "Ronnie Coleman",
    titles: "8x Mr. Olympia",
    philosophy: "Heavy weight, high volume. 'Light weight baby!'",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1470&auto=format&fit=crop",
    workout: [
      { name: "Barbell Squats", sets: 5, reps: "10-12" },
      { name: "Walking Lunges", sets: 3, reps: "100 yards" },
      { name: "Deadlifts", sets: 4, reps: "6-10" },
      { name: "T-Bar Rows", sets: 4, reps: "10-12" }
    ]
  },
  {
    name: "Jay Cutler",
    titles: "4x Mr. Olympia",
    philosophy: "High volume, strict isolation, and muscle confusion.",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=1470&auto=format&fit=crop",
    workout: [
      { name: "Leg Press", sets: 4, reps: "15-20" },
      { name: "Hack Squats", sets: 4, reps: "12-15" },
      { name: "Dumbbell Bench Press", sets: 4, reps: "10-12" },
      { name: "Lat Pulldowns", sets: 4, reps: "12-15" }
    ]
  },
  {
    name: "Arnold Schwarzenegger",
    titles: "7x Mr. Olympia",
    philosophy: "High volume, antagonistic supersets, mind-muscle connection.",
    image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1470&auto=format&fit=crop",
    workout: [
      { name: "Bench Press (Superset)", sets: 5, reps: "8-12" },
      { name: "Wide-Grip Pull-Ups", sets: 5, reps: "8-12" },
      { name: "Barbell Curls", sets: 5, reps: "10" },
      { name: "Overhead Press", sets: 5, reps: "8-10" }
    ]
  },
  {
    name: "Dorian Yates",
    titles: "6x Mr. Olympia",
    philosophy: "Blood and Guts: High Intensity Training (HIT). One all-out working set to absolute failure.",
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=1469&auto=format&fit=crop",
    workout: [
      { name: "Yates Rows (Underhand)", sets: 1, reps: "6-8 (to failure)" },
      { name: "Incline Smith Press", sets: 1, reps: "6-8 (to failure)" },
      { name: "Leg Press", sets: 1, reps: "10-12 (to failure)" },
      { name: "Machine Pullovers", sets: 1, reps: "8-10 (to failure)" }
    ]
  },
  {
    name: "Phil Heath",
    titles: "7x Mr. Olympia",
    philosophy: "FST-7 (Fascia Stretch Training). 7 sets of 10-12 reps with 30-45s rest at the end.",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1470&auto=format&fit=crop",
    workout: [
      { name: "Incline Dumbbell Press", sets: 4, reps: "8-12" },
      { name: "Cable Crossovers (FST-7)", sets: 7, reps: "10-12" },
      { name: "Leg Extensions (FST-7)", sets: 7, reps: "10-12" },
      { name: "Seated Calf Raises", sets: 4, reps: "15-20" }
    ]
  }
];

export function Diamond() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const isDiamond = profile?.subscription === "diamond" || profile?.subscription === "premium";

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
          <h1 className="font-headline text-on-surface font-bold tracking-tight text-xl flex items-center gap-2">
            <Gem className="w-5 h-5 text-teal-400" /> Diamond Exercises
          </h1>
        </div>
      </header>

      <main className="pt-24 pb-32 px-6 max-w-2xl mx-auto min-h-screen relative z-10">
        <section className="mb-10">
          <div className="mb-6">
            <p className="font-label text-teal-400 text-sm tracking-widest uppercase mb-1">
              Legendary Routines
            </p>
            <h2 className="font-headline text-4xl font-extrabold text-on-surface">
              Mr. Olympia Workouts
            </h2>
            <p className="text-on-surface-variant mt-2 text-sm">
              Train like the greatest bodybuilders of all time. These routines are analyzed and curated from the champions themselves.
            </p>
          </div>
        </section>

        <section className="space-y-8">
          {olympiaWinners.map((winner, idx) => (
            <div key={idx} className="relative rounded-[32px] overflow-hidden bg-surface-container-low border border-outline-variant/20 shadow-2xl group">
              {/* Premium Lock Overlay */}
              {!isDiamond && (
                <div className="absolute inset-0 z-20 backdrop-blur-md bg-background/60 flex flex-col items-center justify-center p-6 text-center transition-all">
                  <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4 shadow-xl">
                    <Lock className="w-8 h-8 text-on-surface-variant" />
                  </div>
                  <h4 className="font-headline font-bold text-xl mb-2 flex items-center gap-2">
                    <Gem className="w-5 h-5 text-teal-400" /> Diamond Exclusive
                  </h4>
                  <p className="text-sm text-on-surface-variant mb-6 max-w-xs">
                    Unlock the exact routines used by Mr. Olympia winners to build their legendary physiques.
                  </p>
                  <button onClick={() => navigate('/profile')} className="kinetic-gradient text-on-primary font-bold py-3 px-8 rounded-full shadow-[0_0_20px_rgba(87,241,219,0.3)] hover:scale-105 transition-transform">
                    Upgrade to Diamond for ₹119/mo
                  </button>
                </div>
              )}

              <div className={cn("relative z-10", !isDiamond && "opacity-40 pointer-events-none blur-sm")}>
                {/* Header Image */}
                <div className="h-48 w-full relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low to-transparent z-10"></div>
                  <img src={winner.image} alt={winner.name} className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-6 z-20">
                    <h3 className="font-headline text-3xl font-black text-white drop-shadow-lg">{winner.name}</h3>
                    <p className="text-teal-400 font-bold text-sm tracking-widest uppercase drop-shadow-md">{winner.titles}</p>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="mb-6 bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/10">
                    <p className="text-sm text-on-surface-variant italic">"{winner.philosophy}"</p>
                  </div>

                  <h4 className="font-headline font-bold text-lg mb-4 flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-400" /> Signature Routine
                  </h4>
                  
                  <div className="space-y-3">
                    {winner.workout.map((exercise, eIdx) => (
                      <div key={eIdx} className="flex items-center justify-between bg-surface-container p-4 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center">
                            <Dumbbell className="w-5 h-5 text-teal-400/70" />
                          </div>
                          <span className="font-bold text-on-surface">{exercise.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-sm font-bold text-teal-400">{exercise.sets} Sets</span>
                          <span className="block text-xs text-on-surface-variant">{exercise.reps} Reps</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </section>
      </main>

      {/* Decorative Atmosphere */}
      <div className="fixed top-1/4 -right-24 w-64 h-64 bg-teal-400/10 rounded-full blur-[120px] z-0 pointer-events-none"></div>
      <div className="fixed bottom-1/4 -left-24 w-80 h-80 bg-purple-500/5 rounded-full blur-[150px] z-0 pointer-events-none"></div>

      <BottomNav />
    </div>
  );
}
