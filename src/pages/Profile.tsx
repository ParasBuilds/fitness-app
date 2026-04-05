import { ArrowLeft, Crown, LogOut, Settings, Camera, Lock, Loader2, X, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "../lib/utils";
import { toast } from "sonner";

export function Profile() {
  const navigate = useNavigate();
  const { user, profile, updateProfile, signOut } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [goal, setGoal] = useState<"Fat Loss" | "Balance" | "Muscle Gain">("Balance");
  const [height, setHeight] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [dob, setDob] = useState<string>("");
  const [maintenanceCalories, setMaintenanceCalories] = useState<string>("");
  const [activityLevel, setActivityLevel] = useState<"sedentary" | "light" | "moderate" | "active" | "very_active">("moderate");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [confirmTier, setConfirmTier] = useState<'pro' | 'diamond' | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const h = parseFloat(height);
    const w = parseFloat(weight);
    const m = parseInt(maintenanceCalories);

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
    if (!maintenanceCalories || isNaN(m) || m < 500 || m > 10000) {
      newErrors.maintenanceCalories = "Calories must be between 500 and 10000.";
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
      if (profile.maintenanceCalories) setMaintenanceCalories(profile.maintenanceCalories.toString());
      if (profile.activityLevel) setActivityLevel(profile.activityLevel);
    }
  }, [profile]);

  const handleSave = async () => {
    if (!validate()) return;

    const h = parseFloat(height);
    const w = parseFloat(weight);
    const m = parseInt(maintenanceCalories);
    
    await updateProfile({
      height: h,
      weight: w,
      dob,
      activityLevel,
      goal,
      maintenanceCalories: m
    });
    setIsEditing(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleUpgrade = (tier: 'pro' | 'diamond') => {
    setConfirmTier(tier);
  };

  const processPayment = async () => {
    if (!confirmTier || isUpgrading) return;
    setIsUpgrading(true);

    try {
      const loadRazorpayScript = () => {
        return new Promise((resolve) => {
          if ((window as any).Razorpay) {
            resolve(true);
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });
      };

      const res = await loadRazorpayScript();

      if (!res) {
        toast.error("Razorpay SDK failed to load. Are you online?");
        setIsUpgrading(false);
        return;
      }

      const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!keyId || keyId === "rzp_test_dummykey") {
        toast.error("Payment configuration missing. Please add VITE_RAZORPAY_KEY_ID to your environment variables.");
        setIsUpgrading(false);
        return;
      }

      const amount = confirmTier === 'diamond' ? "11900" : "6900";
      const name = confirmTier === 'diamond' ? "Equilibrium Diamond" : "Equilibrium Pro";

      const options = {
        key: keyId,
        amount: amount,
        currency: "INR",
        name: name,
        description: "Monthly Subscription",
        handler: async function (response: any) {
          try {
            await updateProfile({ subscription: confirmTier });
            setConfirmTier(null);
            setShowSuccess(true);
          } catch (error) {
            toast.error("Failed to update profile after payment.");
          } finally {
            setIsUpgrading(false);
          }
        },
        prefill: {
          name: user?.displayName || "",
          email: user?.email || "",
        },
        theme: {
          color: "#57F1DB",
        },
        modal: {
          ondismiss: function() {
            setIsUpgrading(false);
            toast.error("Payment cancelled");
          }
        }
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.on('payment.failed', function (response: any) {
        toast.error(response.error.description || "Payment failed");
        setIsUpgrading(false);
      });
      paymentObject.open();
    } catch (error: any) {
      console.error("Payment initialization error:", error);
      toast.error(error.message || "An error occurred while starting payment.");
      setIsUpgrading(false);
    }
  };

  const isPro = profile?.subscription === "pro" || profile?.subscription === "premium";
  const isDiamond = profile?.subscription === "diamond";
  const isPremium = isPro || isDiamond;

  return (
    <div className="min-h-screen flex flex-col relative bg-surface pb-24">
      {/* Header */}
      <header className="bg-transparent backdrop-blur-xl docked full-width top-0 z-50 flex justify-between items-center px-6 py-4 w-full">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container hover:bg-surface-container-high transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-on-surface" />
        </button>
        <span className="text-xl font-black text-on-surface tracking-widest uppercase font-headline">
          Profile
        </span>
        <button 
          onClick={handleSignOut}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container hover:bg-error/20 hover:text-error transition-colors text-on-surface-variant"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-grow container mx-auto px-6 pt-24 max-w-2xl relative z-10">
        
        {/* Profile Info */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-4 group">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-surface-container-highest shadow-xl">
              <img
                alt="User Profile"
                className="w-full h-full object-cover"
                src={user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuADbSDlX3N5fuBFpEv72Br_XUAThZOoxalCTf8iOrm1m31VckPBGMPwi2S0OVksi4PzrFWX87me43wdQ8EWjVbtSmcC6dQohNQ7YhrT9G6hoWNE5gJFLLGUgSFcZ_dd0x0mt5CzPgRiuIe4HpAbLwy0FR7wC18cFT6oiRv7VgBEqY4kiUPAYBgDGF0cbwPIToqFVuoLrvuIDE3R3N0uXLJiXhZq6Vw3kVlgQLf8w-3j0cfsyqvXavlPOGR3_Ws1pwSj5vCWplvDAPU"}
              />
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">{user?.displayName || "User"}</h2>
          <p className="text-on-surface-variant text-sm">{user?.email}</p>
        </div>

        {/* Premium Section */}
        <section className="mb-10 space-y-4">
          <div className={cn(
            "p-6 rounded-[24px] relative overflow-hidden",
            isPro ? "kinetic-gradient" : "glass-card border border-primary/20"
          )}>
            {isPro ? (
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white">
                  <Crown className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-headline font-bold text-white text-lg">Equilibrium Pro</h3>
                  <p className="text-white/80 text-sm">Active Subscription</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                    <Crown className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-primary text-lg mb-1">Unlock Pro Features</h3>
                    <p className="text-on-surface-variant text-sm mb-2">
                      Get highly accurate AI meal plans and exclusive paid workouts.
                    </p>
                    <p className="text-xs font-bold text-on-surface">Only ₹69 / month</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleUpgrade('pro')}
                  disabled={isUpgrading}
                  className="w-full md:w-auto kinetic-gradient text-on-primary font-bold py-3 px-6 rounded-xl whitespace-nowrap hover:scale-105 transition-transform shadow-[0_0_20px_rgba(87,241,219,0.3)] disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isUpgrading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Upgrade to Pro"
                  )}
                </button>
              </div>
            )}
          </div>

          <div className={cn(
            "p-6 rounded-[24px] relative overflow-hidden",
            isDiamond ? "bg-gradient-to-r from-yellow-400 to-yellow-600" : "glass-card border border-yellow-400/20"
          )}>
            {isDiamond ? (
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white">
                  <Crown className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-headline font-bold text-white text-lg">Equilibrium Diamond</h3>
                  <p className="text-white/80 text-sm">Active Subscription</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center text-yellow-400 shrink-0">
                    <Crown className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-yellow-400 text-lg mb-1">Unlock Diamond Features</h3>
                    <p className="text-on-surface-variant text-sm mb-2">
                      Get access to legendary Mr. Olympia routines and elite coaching.
                    </p>
                    <p className="text-xs font-bold text-on-surface">Only ₹119 / month</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleUpgrade('diamond')}
                  disabled={isUpgrading}
                  className="w-full md:w-auto bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold py-3 px-6 rounded-xl whitespace-nowrap hover:scale-105 transition-transform shadow-[0_0_20px_rgba(250,204,21,0.3)] disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isUpgrading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Upgrade to Diamond"
                  )}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Settings Section */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-headline text-sm font-bold uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Body Metrics & Goals
            </h3>
            <button 
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className="text-primary text-sm font-bold hover:text-secondary transition-colors"
            >
              {isEditing ? "Save Changes" : "Edit"}
            </button>
          </div>

          <div className="glass-card rounded-[24px] p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-on-surface-variant mb-1 uppercase tracking-wider">Height (cm)</label>
                {isEditing ? (
                  <>
                    <input 
                      type="number" 
                      value={height} 
                      onChange={e => { setHeight(e.target.value); setErrors(prev => ({...prev, height: ''})) }} 
                      className={cn(
                        "w-full bg-surface-container border-none rounded-lg p-2 text-on-surface focus:ring-1 outline-none",
                        errors.height ? "focus:ring-red-400 border border-red-400/50" : "focus:ring-primary"
                      )} 
                    />
                    {errors.height && <p className="text-red-400 text-[10px] mt-1">{errors.height}</p>}
                  </>
                ) : (
                  <p className="text-lg font-bold text-on-surface">{height || "--"} cm</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant mb-1 uppercase tracking-wider">Weight (kg)</label>
                {isEditing ? (
                  <>
                    <input 
                      type="number" 
                      value={weight} 
                      onChange={e => { setWeight(e.target.value); setErrors(prev => ({...prev, weight: ''})) }} 
                      className={cn(
                        "w-full bg-surface-container border-none rounded-lg p-2 text-on-surface focus:ring-1 outline-none",
                        errors.weight ? "focus:ring-red-400 border border-red-400/50" : "focus:ring-primary"
                      )} 
                    />
                    {errors.weight && <p className="text-red-400 text-[10px] mt-1">{errors.weight}</p>}
                  </>
                ) : (
                  <p className="text-lg font-bold text-on-surface">{weight || "--"} kg</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant mb-1 uppercase tracking-wider">Date of Birth</label>
                {isEditing ? (
                  <>
                    <input 
                      type="date" 
                      value={dob} 
                      onChange={e => { setDob(e.target.value); setErrors(prev => ({...prev, dob: ''})) }} 
                      className={cn(
                        "w-full bg-surface-container border-none rounded-lg p-2 text-on-surface focus:ring-1 outline-none",
                        errors.dob ? "focus:ring-red-400 border border-red-400/50" : "focus:ring-primary"
                      )} 
                    />
                    {errors.dob && <p className="text-red-400 text-[10px] mt-1">{errors.dob}</p>}
                  </>
                ) : (
                  <p className="text-lg font-bold text-on-surface">{dob || "--"}</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant mb-1 uppercase tracking-wider">Activity Level</label>
                {isEditing ? (
                  <select value={activityLevel} onChange={e => setActivityLevel(e.target.value as any)} className="w-full bg-surface-container border-none rounded-lg p-2 text-on-surface focus:ring-1 focus:ring-primary outline-none">
                    <option value="sedentary">Sedentary</option>
                    <option value="light">Light</option>
                    <option value="moderate">Moderate</option>
                    <option value="active">Active</option>
                    <option value="very_active">Very Active</option>
                  </select>
                ) : (
                  <p className="text-lg font-bold text-on-surface capitalize">{activityLevel.replace('_', ' ')}</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-outline-variant/20">
              <label className="block text-xs text-on-surface-variant mb-1 uppercase tracking-wider">Maintenance Calories</label>
              {isEditing ? (
                <>
                  <input 
                    type="number" 
                    value={maintenanceCalories} 
                    onChange={e => { setMaintenanceCalories(e.target.value); setErrors(prev => ({...prev, maintenanceCalories: ''})) }} 
                    className={cn(
                      "w-full bg-surface-container border-none rounded-lg p-2 text-on-surface focus:ring-1 outline-none",
                      errors.maintenanceCalories ? "focus:ring-red-400 border border-red-400/50" : "focus:ring-primary"
                    )} 
                  />
                  {errors.maintenanceCalories && <p className="text-red-400 text-[10px] mt-1">{errors.maintenanceCalories}</p>}
                </>
              ) : (
                <p className="text-lg font-bold text-on-surface">{maintenanceCalories || "--"} kcal</p>
              )}
            </div>

            <div className="pt-4 border-t border-outline-variant/20">
              <label className="block text-xs text-on-surface-variant mb-2 uppercase tracking-wider">Primary Goal</label>
              {isEditing ? (
                <div className="flex gap-2">
                  <button onClick={() => setGoal("Fat Loss")} className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-colors", goal === "Fat Loss" ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant")}>Fat Loss</button>
                  <button onClick={() => setGoal("Balance")} className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-colors", goal === "Balance" ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant")}>Balance</button>
                  <button onClick={() => setGoal("Muscle Gain")} className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-colors", goal === "Muscle Gain" ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant")}>Muscle Gain</button>
                </div>
              ) : (
                <p className="text-lg font-bold text-on-surface capitalize">{goal}</p>
              )}
            </div>
          </div>
        </section>

      </main>

      {/* Payment Confirmation Modal */}
      {confirmTier && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-surface-container w-full max-w-sm rounded-[32px] p-8 shadow-2xl border border-outline-variant/20 text-center relative overflow-hidden">
            <button 
              onClick={() => !isUpgrading && setConfirmTier(null)}
              disabled={isUpgrading}
              className="absolute top-4 right-4 p-2 bg-surface-container-highest rounded-full hover:bg-surface-variant disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
              <Crown className="w-8 h-8 text-primary" />
            </div>
            
            <h3 className="font-headline text-2xl font-bold mb-2">
              Unlock {confirmTier === 'diamond' ? 'Diamond' : 'Pro'}
            </h3>
            
            <p className="text-on-surface-variant mb-6">
              {confirmTier === 'diamond' 
                ? "Get access to legendary Mr. Olympia routines and elite coaching." 
                : "Get highly accurate AI meal plans and exclusive paid workouts."}
            </p>
            
            <div className="bg-surface-container-lowest p-4 rounded-2xl mb-8">
              <p className="text-sm text-on-surface-variant mb-1">Total Amount</p>
              <p className="font-headline text-3xl font-black">₹{confirmTier === 'diamond' ? '119' : '69'}<span className="text-sm font-normal text-on-surface-variant">/mo</span></p>
            </div>
            
            <button 
              onClick={processPayment}
              disabled={isUpgrading}
              className="w-full kinetic-gradient text-on-primary font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(87,241,219,0.3)] disabled:opacity-70 disabled:hover:scale-100 transition-transform hover:scale-105"
            >
              {isUpgrading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                "Proceed to Pay"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Payment Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-surface-container w-full max-w-sm rounded-[32px] p-8 shadow-2xl border border-outline-variant/20 text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            
            <h3 className="font-headline text-2xl font-bold mb-2">Payment Successful! 🎉</h3>
            <p className="text-on-surface-variant mb-8">
              Your subscription has been activated. Welcome to the elite club.
            </p>
            
            <button 
              onClick={() => {
                setShowSuccess(false);
                navigate('/');
              }}
              className="w-full bg-primary text-on-primary font-bold py-4 px-6 rounded-xl hover:scale-105 transition-transform"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
