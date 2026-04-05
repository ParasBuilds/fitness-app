import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useEffect } from "react";

export function Welcome() {
  const navigate = useNavigate();
  const { user, signInWithGoogle } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/setup");
    }
  }, [user, navigate]);

  return (
    <div className="relative z-10 flex flex-col min-h-screen overflow-hidden bg-surface">
      {/* Hero Background: 3D Human Model Overlay */}
      <div className="fixed inset-0 z-0">
        <img
          alt="3D fitness model"
          className="w-full h-full object-cover opacity-60 mix-blend-screen"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAH766jgh1aN0xuMXXhfquPXQdZpFWaPsX94ly_MWKY9CkNCb9UVaLAMCKNCiy0mb10nJazAYi6VYOlb-_iN1B5Lg3FStLjG2ROqNjCTXlvTecFdxywHKjoPRQgxfCk-oWTJ4iKQoupMB3SG3Bob9AvFtINojM-wp6V491tCJlg6IKAZaSAY0o_J6Hj5HIxsH9Y94fxSmGlYlz0iCqZsh86Gqhbh8YLyMEKofCG1_uZc0L81RQ258KM7jmLFz_MflUsqVmu5EjgCYY"
        />
        {/* Atmospheric Depth Blobs */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-secondary/10 rounded-full blur-[100px]"></div>
      </div>

      {/* TopAppBar */}
      <header className="flex justify-center items-center px-6 py-8 w-full bg-transparent backdrop-blur-xl docked full-width top-0 z-50">
        <span className="text-xl font-black text-teal-400 tracking-widest uppercase font-headline">
          Equilibrium
        </span>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow flex flex-col justify-end px-8 pb-20 md:pb-32 md:max-w-3xl md:mx-auto w-full relative z-10">
        {/* Hero Messaging Group */}
        <div className="mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-card relative overflow-hidden">
            <div className="absolute inset-0 rounded-full p-[1.5px] bg-gradient-to-br from-primary/20 to-transparent [mask:linear-gradient(#fff_0_0)_content-box,linear-gradient(#fff_0_0)] [-webkit-mask-composite:xor] pointer-events-none" />
            <span className="text-primary text-sm font-bold">⚡</span>
            <span className="font-label text-[10px] font-semibold uppercase tracking-[0.2em] text-on-surface-variant">
              Version 2.0 Kinetic
            </span>
          </div>
          <h1 className="font-headline text-5xl md:text-7xl font-extrabold tracking-tight leading-[0.9] text-on-surface perspective-text">
            Find Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Balance
            </span>
          </h1>
          <p className="font-body text-lg md:text-xl text-on-surface-variant/80 max-w-sm leading-relaxed">
            Train smarter. Eat better. Live stronger. Experience the future of
            human performance.
          </p>
        </div>

        {/* Interaction Group */}
        <div className="flex flex-col gap-4">
          <button
            onClick={() => navigate("/setup")}
            className="w-full kinetic-gradient py-5 rounded-full text-on-primary font-headline font-bold text-lg tracking-wide flex items-center justify-center gap-3 ambient-glow hover:scale-[1.02] transition-transform duration-300"
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="flex items-center justify-between px-2 pt-2">
            <button 
              onClick={signInWithGoogle}
              className="text-on-surface-variant font-label text-sm font-medium hover:text-primary transition-colors"
            >
              Sign In
            </button>
            <div className="flex gap-4">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <div className="w-2 h-2 rounded-full bg-surface-container-highest"></div>
              <div className="w-2 h-2 rounded-full bg-surface-container-highest"></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
