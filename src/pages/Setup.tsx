import { Bell, Flame, Dumbbell, Scale, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { cn } from "../lib/utils";
import { useAuth } from "../contexts/AuthContext";

export function Setup() {
  const navigate = useNavigate();
  const { user, profile, updateProfile } = useAuth();
  
  const [goal, setGoal] = useState<"Fat Loss" | "Balance" | "Muscle Gain">("Muscle Gain");
  const [height, setHeight] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [dob, setDob] = useState<string>("");
  const [activityLevel, setActivityLevel] = useState<"sedentary" | "light" | "moderate" | "active" | "very_active">("moderate");
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const h = parseFloat(height);
    const w = parseFloat(weight);

    if (!height || isNaN(h) || h < 50 || h > 300) {
      newErrors.height = "Height must be between 50 and 300 cm.";
    }
    if (!weight || isNaN(w) || w < 20 || w > 500) {
      newErrors.weight = "Weight must be between 20 and 500 kg.";
    }
    if (!dob) {
      newErrors.dob = "Date of birth is required.";
    } else {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const mDiff = today.getMonth() - birthDate.getMonth();
      if (mDiff < 0 || (mDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 10 || age > 120) {
        newErrors.dob = "Age must be between 10 and 120 years.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (profile) {
      if (profile.goal) setGoal(profile.goal);
      if (profile.height) setHeight(profile.height.toString());
      if (profile.weight) setWeight(profile.weight.toString());
      if (profile.dob) setDob(profile.dob);
      if (profile.activityLevel) setActivityLevel(profile.activityLevel);
    }
  }, [profile]);

  const calculateAge = (dobString: string) => {
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const calculateMaintenanceCalories = (w: number, h: number, a: number, act: string) => {
    // Mifflin-St Jeor Equation (assuming male for simplicity, or an average)
    // BMR = 10W + 6.25H - 5A + 5
    const bmr = (10 * w) + (6.25 * h) - (5 * a) + 5;
    let multiplier = 1.2;
    switch (act) {
      case "sedentary": multiplier = 1.2; break;
      case "light": multiplier = 1.375; break;
      case "moderate": multiplier = 1.55; break;
      case "active": multiplier = 1.725; break;
      case "very_active": multiplier = 1.9; break;
    }
    return Math.round(bmr * multiplier);
  };

  const handleSave = async () => {
    if (!validate()) return;

    const h = parseFloat(height);
    const w = parseFloat(weight);
    const age = calculateAge(dob);
    const maintenance = calculateMaintenanceCalories(w, h, age, activityLevel);

    await updateProfile({
      height: h,
      weight: w,
      dob,
      activityLevel,
      goal,
      maintenanceCalories: maintenance
    });

    setShowNotificationPopup(true);
  };

  const handleCompleteSetup = async () => {
    if ("Notification" in window) {
      await Notification.requestPermission();
    }
    setShowNotificationPopup(false);
    navigate("/home");
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface">
      {/* TopAppBar */}
      <header className="bg-transparent backdrop-blur-xl docked full-width top-0 z-50 flex justify-between items-center px-6 py-4 w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-outline-variant/30">
            <img
              alt="User Profile"
              className="w-full h-full object-cover"
              src={user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuADbSDlX3N5fuBFpEv72Br_XUAThZOoxalCTf8iOrm1m31VckPBGMPwi2S0OVksi4PzrFWX87me43wdQ8EWjVbtSmcC6dQohNQ7YhrT9G6hoWNE5gJFLLGUgSFcZ_dd0x0mt5CzPgRiuIe4HpAbLwy0FR7wC18cFT6oiRv7VgBEqY4kiUPAYBgDGF0cbwPIToqFVuoLrvuIDE3R3N0uXLJiXhZq6Vw3kVlgQLf8w-3j0cfsyqvXavlPOGR3_Ws1pwSj5vCWplvDAPU"}
            />
          </div>
          <span className="text-xl font-black text-teal-400 tracking-widest uppercase font-headline">
            Equilibrium
          </span>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-6 pt-24 pb-32 max-w-4xl relative z-10">
        {/* Header Section */}
        <section className="mb-12">
          <h1 className="font-headline text-5xl font-extrabold tracking-tight text-on-surface mb-3">
            Define your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Baseline.
            </span>
          </h1>
          <p className="text-on-surface-variant font-body text-lg max-w-xl">
            Enter your metrics to calibrate your kinetic journey.
          </p>
        </section>

        {/* Input Section */}
        <section className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block font-headline text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-2 ml-1">
              Height (cm)
            </label>
            <input
              className={cn(
                "w-full bg-surface-container-lowest border-none rounded-xl py-4 px-6 text-xl font-headline font-bold text-primary placeholder:text-surface-variant focus:ring-0 focus:shadow-[0_0_25px_rgba(87,241,219,0.15)] transition-all duration-300 glass-card outline-none",
                errors.height ? "border border-red-400/50 shadow-[0_0_15px_rgba(248,113,113,0.15)]" : ""
              )}
              placeholder="175"
              type="number"
              value={height}
              onChange={(e) => { setHeight(e.target.value); setErrors(prev => ({...prev, height: ''})) }}
            />
            {errors.height && <p className="text-red-400 text-xs mt-2 ml-1">{errors.height}</p>}
          </div>
          <div>
            <label className="block font-headline text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-2 ml-1">
              Weight (kg)
            </label>
            <input
              className={cn(
                "w-full bg-surface-container-lowest border-none rounded-xl py-4 px-6 text-xl font-headline font-bold text-primary placeholder:text-surface-variant focus:ring-0 focus:shadow-[0_0_25px_rgba(87,241,219,0.15)] transition-all duration-300 glass-card outline-none",
                errors.weight ? "border border-red-400/50 shadow-[0_0_15px_rgba(248,113,113,0.15)]" : ""
              )}
              placeholder="70"
              type="number"
              value={weight}
              onChange={(e) => { setWeight(e.target.value); setErrors(prev => ({...prev, weight: ''})) }}
            />
            {errors.weight && <p className="text-red-400 text-xs mt-2 ml-1">{errors.weight}</p>}
          </div>
          <div>
            <label className="block font-headline text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-2 ml-1">
              Date of Birth
            </label>
            <input
              className={cn(
                "w-full bg-surface-container-lowest border-none rounded-xl py-4 px-6 text-xl font-headline font-bold text-primary placeholder:text-surface-variant focus:ring-0 focus:shadow-[0_0_25px_rgba(87,241,219,0.15)] transition-all duration-300 glass-card outline-none",
                errors.dob ? "border border-red-400/50 shadow-[0_0_15px_rgba(248,113,113,0.15)]" : ""
              )}
              type="date"
              value={dob}
              onChange={(e) => { setDob(e.target.value); setErrors(prev => ({...prev, dob: ''})) }}
            />
            {errors.dob && <p className="text-red-400 text-xs mt-2 ml-1">{errors.dob}</p>}
          </div>
          <div>
            <label className="block font-headline text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-2 ml-1">
              Activity Level
            </label>
            <select
              className="w-full bg-surface-container-lowest border-none rounded-xl py-4 px-6 text-xl font-headline font-bold text-primary focus:ring-0 focus:shadow-[0_0_25px_rgba(87,241,219,0.15)] transition-all duration-300 glass-card outline-none appearance-none"
              value={activityLevel}
              onChange={(e) => setActivityLevel(e.target.value as any)}
            >
              <option value="sedentary">Sedentary</option>
              <option value="light">Lightly Active</option>
              <option value="moderate">Moderately Active</option>
              <option value="active">Very Active</option>
              <option value="very_active">Extra Active</option>
            </select>
          </div>
        </section>

        {/* Goal Selection Grid */}
        <section className="mb-16">
          <h2 className="font-headline text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-8 ml-1">
            Select Your Primary Goal
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Fat Loss Card */}
            <button
              onClick={() => setGoal("Fat Loss")}
              className={cn(
                "p-8 rounded-[24px] text-left group transition-all duration-500 relative overflow-hidden",
                goal === "Fat Loss"
                  ? "bg-surface-container-low border border-primary/30 shadow-[0_0_25px_rgba(87,241,219,0.15)]"
                  : "glass-card hover:bg-surface-container-high"
              )}
            >
              <div
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center mb-6 transition-colors",
                  goal === "Fat Loss"
                    ? "bg-primary-container/20 text-primary"
                    : "bg-surface-container-highest text-on-surface-variant group-hover:text-primary"
                )}
              >
                <Flame className="w-8 h-8" />
              </div>
              <h3
                className={cn(
                  "font-headline text-xl font-bold mb-2",
                  goal === "Fat Loss" ? "text-primary" : ""
                )}
              >
                Fat Loss
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Prioritize metabolic efficiency and body composition through a
                controlled deficit.
              </p>
            </button>

            {/* Muscle Gain Card */}
            <button
              onClick={() => setGoal("Muscle Gain")}
              className={cn(
                "p-8 rounded-[24px] text-left group transition-all duration-500 relative overflow-hidden",
                goal === "Muscle Gain"
                  ? "bg-surface-container-low border border-primary/30 shadow-[0_0_25px_rgba(87,241,219,0.15)]"
                  : "glass-card hover:bg-surface-container-high"
              )}
            >
              <div
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center mb-6 transition-colors",
                  goal === "Muscle Gain"
                    ? "bg-primary-container/20 text-primary"
                    : "bg-surface-container-highest text-on-surface-variant group-hover:text-primary"
                )}
              >
                <Dumbbell className="w-8 h-8" />
              </div>
              <h3
                className={cn(
                  "font-headline text-xl font-bold mb-2",
                  goal === "Muscle Gain" ? "text-primary" : ""
                )}
              >
                Muscle Gain
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Optimize hypertrophy with strategic surplus and progressive
                overload tracking.
              </p>
            </button>

            {/* Balance Card */}
            <button
              onClick={() => setGoal("Balance")}
              className={cn(
                "p-8 rounded-[24px] text-left group transition-all duration-500 relative overflow-hidden",
                goal === "Balance"
                  ? "bg-surface-container-low border border-primary/30 shadow-[0_0_25px_rgba(87,241,219,0.15)]"
                  : "glass-card hover:bg-surface-container-high"
              )}
            >
              <div
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center mb-6 transition-colors",
                  goal === "Balance"
                    ? "bg-primary-container/20 text-primary"
                    : "bg-surface-container-highest text-on-surface-variant group-hover:text-primary"
                )}
              >
                <Scale className="w-8 h-8" />
              </div>
              <h3
                className={cn(
                  "font-headline text-xl font-bold mb-2",
                  goal === "Balance" ? "text-primary" : ""
                )}
              >
                Balance
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Maintain current physique while improving athletic performance
                and recovery.
              </p>
            </button>
          </div>
        </section>

        {/* CTA Action */}
        <div className="flex justify-center md:justify-end">
          <button
            onClick={handleSave}
            disabled={!height || !weight || !dob}
            className="bg-gradient-to-r from-primary to-secondary text-on-primary font-headline font-extrabold text-lg px-12 py-5 rounded-full shadow-[0_0_40px_rgba(87,241,219,0.2)] hover:scale-105 active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
          >
            Save Profile
          </button>
        </div>
      </main>

      {/* Notification Popup Modal */}
      {showNotificationPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
          <div className="bg-surface-container p-8 rounded-[32px] max-w-sm w-full border border-primary/20 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 kinetic-gradient"></div>
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary">
              <Bell className="w-8 h-8" />
            </div>
            <h3 className="font-headline text-2xl font-bold mb-2">Enable Notifications</h3>
            <p className="text-on-surface-variant mb-8 text-sm leading-relaxed">
              Get reminders for your workouts, meals, and daily step goals. Stay on track with Equilibrium.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleCompleteSetup}
                className="w-full kinetic-gradient text-on-primary font-bold py-4 rounded-xl flex items-center justify-center gap-2"
              >
                Allow Notifications
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setShowNotificationPopup(false);
                  navigate("/home");
                }}
                className="w-full bg-transparent text-on-surface-variant font-bold py-4 rounded-xl hover:bg-surface-container-highest transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decorative Background Elements */}
      <div className="fixed top-1/4 -right-20 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-1/4 -left-20 w-96 h-96 bg-secondary/5 rounded-full blur-[120px] pointer-events-none"></div>
    </div>
  );
}
