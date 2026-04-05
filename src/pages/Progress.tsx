import { ArrowLeft, Bell, TrendingUp, Droplet, Zap, Moon } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "sonner";

export function Progress() {
  const navigate = useNavigate();
  const { profile, updateProfile } = useAuth();

  // Hydration Logic
  const hydrationGoal = profile?.weight ? Math.round(profile.weight * 35) : 3000;
  const todayDateStr = new Date().toISOString().split('T')[0];
  const currentHydration = profile?.waterIntakeDate === todayDateStr ? (profile?.waterIntake || 0) : 0;
  const hydrationPercentage = Math.min(100, (currentHydration / hydrationGoal) * 100);
  const hydrationDashoffset = 440 - (440 * hydrationPercentage) / 100;

  const handleAddWater = async () => {
    const newAmount = currentHydration + 250;
    await updateProfile({ waterIntake: newAmount, waterIntakeDate: todayDateStr });
    toast.success("Added 250ml of water!");
  };

  // Sleep Logic
  const sleepLogs = profile?.sleepLogs || [];
  const recentSleep = sleepLogs.slice(-7);
  const avgSleep = recentSleep.length > 0 
    ? recentSleep.reduce((acc, log) => acc + log.hours, 0) / recentSleep.length 
    : 0;
  
  const sleepScore = Math.min(100, (avgSleep / 8) * 100);
  
  // Recovery Score
  const streakFactor = Math.max(0, 100 - (profile?.currentStreak || 0) * 5); // Higher streak = lower recovery score (needs rest)
  const recoveryScore = Math.round((hydrationPercentage * 0.3) + (sleepScore * 0.5) + (streakFactor * 0.2)) || 0;
  let recoveryMessage = "Focus on resting and hydrating today.";
  if (recoveryScore > 80) recoveryMessage = "Today is optimal for a high-intensity session.";
  else if (recoveryScore > 50) recoveryMessage = "Good for a moderate workout.";
  if ((profile?.currentStreak || 0) > 5) recoveryMessage += " You've been on a long streak, consider an active recovery day.";

  // Consistency Score
  let consistencyScore = 0;
  if (profile?.createdAt) {
    const createdDate = new Date(profile.createdAt);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - createdDate.getTime());
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    consistencyScore = Math.min(100, Math.round(((profile?.totalWorkouts || 0) / diffDays) * 100));
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary selection:text-on-primary overflow-hidden relative">
      {/* TopAppBar */}
      <header className="fixed top-0 z-50 w-full bg-transparent backdrop-blur-xl flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center p-2 rounded-full hover:bg-surface-container-high transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-on-surface" />
          </button>
          <h1 className="font-headline text-xl font-black text-teal-400 tracking-widest uppercase">
            Analytics
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Bell className="w-6 h-6 text-on-surface" />
          <div className="w-10 h-10 rounded-full border-2 border-primary/20 overflow-hidden">
            <img
              className="w-full h-full object-cover"
              alt="User"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxIzC9MK8S1A4kMqmC-vTbI1oKVmyI5N5Ui8errUdvdLA_pJSKBvzDIWCq2XHcDS-Nh5xkuEl09odNacvpbX0otY1gp5oD6NB9888Bo7rL8pI61IO3lMesU2SuxgCVWGfoT-HrpoEyiwv56zHtw8-jwQcgzDyAIkSwL0uXIx-RFyXCJwTe8PWDEhiqDwFqGDubGlTJyAIYKJn09hRIPbXIs4BSQi0AtLabNyoB4xeWTzREAdfruWp1cKnd6QfIOqSkdKsQhebiuZY"
            />
          </div>
        </div>
      </header>

      <main className="pt-24 pb-32 px-6 max-w-5xl mx-auto space-y-12 relative z-10">
        {/* Hero Stats Row: Asymmetric Layout */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
          <div className="md:col-span-8">
            <p className="font-label text-on-surface-variant text-sm tracking-widest uppercase mb-2">
              Performance Overview
            </p>
            <h2 className="font-headline text-6xl md:text-8xl font-extrabold tracking-tight text-on-surface">
              Kinetic <span className="text-primary italic">Flow</span>
            </h2>
          </div>
          <div className="md:col-span-4 flex flex-col gap-4">
            <div className="glass-card p-6 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-label text-on-surface-variant text-xs uppercase tracking-tighter mb-1">
                  Workout Streak
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-4xl font-bold text-orange-400">
                    {profile?.currentStreak || 0}
                  </span>
                  <span className="text-sm font-bold text-on-surface-variant">Days</span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-label text-on-surface-variant text-xs uppercase tracking-tighter mb-1">
                  Best
                </p>
                <span className="font-headline text-2xl font-bold text-on-surface">
                  {profile?.bestStreak || 0}
                </span>
              </div>
            </div>
            <div className="glass-card p-6 rounded-xl flex justify-between items-center">
              <div>
                <p className="font-label text-on-surface-variant text-xs uppercase tracking-tighter mb-1">
                  Total Workouts
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-4xl font-bold text-primary">
                    {profile?.totalWorkouts || 0}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-label text-on-surface-variant text-xs uppercase tracking-tighter mb-1">
                  Consistency
                </p>
                <span className="font-headline text-2xl font-bold text-on-surface">
                  {consistencyScore}%
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid Progress */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Heart Rate Graph Card */}
          <div className="md:col-span-2 glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div className="flex justify-between items-start mb-8 relative z-10">
              <div>
                <h3 className="font-headline text-2xl font-bold mb-1">
                  Heart Rate
                </h3>
                <p className="text-on-surface-variant text-sm">
                  Last 24 hours (BPM)
                </p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-headline font-black text-primary text-glow">
                  72
                </p>
                <p className="text-[10px] text-tertiary uppercase tracking-widest">
                  Resting Avg
                </p>
              </div>
            </div>

            {/* Line Graph Visualization */}
            <div className="h-48 w-full flex items-end gap-1 relative">
              <svg
                className="absolute inset-0 w-full h-full opacity-40"
                preserveAspectRatio="none"
                viewBox="0 0 400 100"
              >
                <path
                  className="text-primary"
                  d="M0,80 Q50,20 100,60 T200,40 T300,80 T400,20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                ></path>
                <path
                  d="M0,80 Q50,20 100,60 T200,40 T300,80 T400,20 L400,100 L0,100 Z"
                  fill="url(#gradient-pulse)"
                  opacity="0.1"
                ></path>
                <defs>
                  <linearGradient id="gradient-pulse" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#57f1db"></stop>
                    <stop offset="100%" stopColor="transparent"></stop>
                  </linearGradient>
                </defs>
              </svg>
              {/* Time labels */}
              <div className="absolute bottom-0 w-full flex justify-between text-[10px] text-on-surface-variant/40 pt-4">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:59</span>
              </div>
            </div>
          </div>

          {/* Water Intake: Circular Progress */}
          <div className="glass-card p-8 rounded-3xl flex flex-col items-center justify-center text-center">
            <h3 className="font-headline text-lg font-bold mb-6">Hydration</h3>
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  className="text-surface-container-highest"
                  cx="80"
                  cy="80"
                  fill="transparent"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                ></circle>
                <circle
                  className="text-secondary transition-all duration-1000"
                  cx="80"
                  cy="80"
                  fill="transparent"
                  r="70"
                  stroke="currentColor"
                  strokeDasharray="440"
                  strokeDashoffset={hydrationDashoffset}
                  strokeLinecap="round"
                  strokeWidth="12"
                ></circle>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Droplet className="w-8 h-8 text-secondary mb-1" />
                <p className="font-headline text-2xl font-bold">
                  {(currentHydration / 1000).toFixed(1)}<span className="text-sm font-normal text-on-surface-variant">/{(hydrationGoal / 1000).toFixed(1)}L</span>
                </p>
              </div>
            </div>
            <button 
              onClick={handleAddWater}
              className="mt-6 font-label text-xs font-bold tracking-widest text-primary uppercase flex items-center gap-2 group hover:text-primary/80 transition-colors"
            >
              Add 250ml{" "}
              <span className="text-sm group-hover:translate-y-[-2px] transition-transform">
                +
              </span>
            </button>
          </div>

          {/* Weekly Consistency: Smooth Bar Chart */}
          <div className="md:col-span-3 glass-card p-8 rounded-3xl">
            <div className="flex justify-between items-end mb-10">
              <div>
                <h3 className="font-headline text-2xl font-bold">
                  Consistency
                </h3>
                <p className="text-on-surface-variant text-sm">
                  Activity density per week
                </p>
              </div>
              <div className="flex gap-2">
                <div className="px-3 py-1 bg-surface-container-highest rounded-full text-[10px] font-bold uppercase tracking-wider text-on-surface">
                  This Week
                </div>
                <div className="px-3 py-1 border border-outline-variant/30 rounded-full text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Last Week
                </div>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-4 h-48 items-end">
              {[
                { day: "Mon", height: "60%", hover: "h-28", base: "h-24" },
                { day: "Tue", height: "85%", hover: "h-44", base: "h-40" },
                { day: "Wed", height: "40%", hover: "h-20", base: "h-16" },
                { day: "Thu", height: "75%", hover: "h-36", base: "h-32" },
                {
                  day: "Fri",
                  height: "100%",
                  hover: "h-48",
                  base: "h-44",
                  active: true,
                },
                { day: "Sat", height: "50%", hover: "h-24", base: "h-20" },
                { day: "Sun", height: "30%", hover: "h-16", base: "h-12" },
              ].map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col items-center gap-3 group"
                >
                  <div
                    className={`w-full bg-surface-container-highest rounded-full ${item.base} group-hover:${item.hover} transition-all duration-500 relative`}
                  >
                    <div
                      className={`absolute bottom-0 w-full rounded-full ${
                        item.active ? "kinetic-gradient" : "bg-primary"
                      }`}
                      style={{ height: item.height }}
                    ></div>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-tighter ${
                      item.active ? "text-primary" : "text-on-surface-variant"
                    }`}
                  >
                    {item.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dynamic Insights: Horizontal Scroll or Wide Card */}
        <section className="space-y-6">
          <h3 className="font-headline text-xl font-bold px-1">AI Insights</h3>
          <div className="flex flex-col md:flex-row gap-6">
            {/* Card 1 */}
            <div className="flex-1 glass-card p-6 rounded-2xl flex gap-6 items-center">
              <div className="w-16 h-16 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary shrink-0">
                <Zap className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant uppercase tracking-widest mb-1">
                  Recovery Peak
                </p>
                <p className="text-sm font-medium leading-relaxed">
                  Your estimated recovery is at <span className="text-tertiary">{recoveryScore}%</span>.
                  {" "}{recoveryMessage}
                </p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="flex-1 glass-card p-6 rounded-2xl flex gap-6 items-center">
              <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                <Moon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant uppercase tracking-widest mb-1">
                  Sleep Quality
                </p>
                <p className="text-sm font-medium leading-relaxed">
                  {avgSleep > 0 ? (
                    <>You averaged <span className="text-secondary">{avgSleep.toFixed(1)} hours</span> of sleep recently.</>
                  ) : (
                    <>Log your sleep to get insights on your recovery.</>
                  )}
                </p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="flex-1 glass-card p-6 rounded-2xl flex gap-6 items-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <TrendingUp className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant uppercase tracking-widest mb-1">
                  Consistency Score
                </p>
                <p className="text-sm font-medium leading-relaxed">
                  You are working out on <span className="text-primary">{consistencyScore}%</span> of days since joining. Keep it up!
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Background Decorative Blobs */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/5 blur-[120px] rounded-full pointer-events-none z-0"></div>

      <BottomNav />
    </div>
  );
}
