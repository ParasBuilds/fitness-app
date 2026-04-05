import { NavLink } from "react-router-dom";
import { LayoutDashboard, Dumbbell, Utensils, LineChart, Gem } from "lucide-react";
import { cn } from "../lib/utils";

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-8 pt-4 bg-slate-900/40 backdrop-blur-2xl rounded-t-[24px] z-50 shadow-[0_-4px_40px_rgba(45,212,191,0.08)]">
      <NavLink
        to="/home"
        className={({ isActive }) =>
          cn(
            "flex flex-col items-center justify-center transition-all",
            isActive
              ? "text-teal-400 scale-110"
              : "text-slate-500 opacity-60 hover:opacity-100"
          )
        }
      >
        <LayoutDashboard className="w-6 h-6 mb-1" />
        <span className="font-headline text-[10px] font-semibold uppercase tracking-widest">
          Home
        </span>
      </NavLink>

      <NavLink
        to="/workout"
        className={({ isActive }) =>
          cn(
            "flex flex-col items-center justify-center transition-all",
            isActive
              ? "text-teal-400 scale-110"
              : "text-slate-500 opacity-60 hover:opacity-100"
          )
        }
      >
        <Dumbbell className="w-6 h-6 mb-1" />
        <span className="font-headline text-[10px] font-semibold uppercase tracking-widest">
          Workout
        </span>
      </NavLink>

      <NavLink
        to="/food"
        className={({ isActive }) =>
          cn(
            "flex flex-col items-center justify-center transition-all",
            isActive
              ? "text-teal-400 scale-110"
              : "text-slate-500 opacity-60 hover:opacity-100"
          )
        }
      >
        <Utensils className="w-6 h-6 mb-1" />
        <span className="font-headline text-[10px] font-semibold uppercase tracking-widest">
          Food
        </span>
      </NavLink>

      <NavLink
        to="/diamond"
        className={({ isActive }) =>
          cn(
            "flex flex-col items-center justify-center transition-all",
            isActive
              ? "text-teal-400 scale-110"
              : "text-slate-500 opacity-60 hover:opacity-100"
          )
        }
      >
        <Gem className="w-6 h-6 mb-1" />
        <span className="font-headline text-[10px] font-semibold uppercase tracking-widest">
          Diamond
        </span>
      </NavLink>

      <NavLink
        to="/progress"
        className={({ isActive }) =>
          cn(
            "flex flex-col items-center justify-center transition-all",
            isActive
              ? "text-teal-400 scale-110"
              : "text-slate-500 opacity-60 hover:opacity-100"
          )
        }
      >
        <LineChart className="w-6 h-6 mb-1" />
        <span className="font-headline text-[10px] font-semibold uppercase tracking-widest">
          Progress
        </span>
      </NavLink>
    </nav>
  );
}
