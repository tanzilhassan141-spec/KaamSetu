import { Link } from "react-router-dom";
import {
  UserRound,
  BriefcaseBusiness,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const portals = [
  {
    title: "Customer Portal",
    description:
      "Find trusted professionals, book services and manage your bookings.",
    detail: "For customers",
    icon: UserRound,
    path: "/login?portal=customer",
  },
  {
    title: "Professional Portal",
    description:
      "Manage service requests, jobs, customer bookings and your earnings.",
    detail: "For service professionals",
    icon: BriefcaseBusiness,
    path: "/login?portal=professional",
  },
  {
    title: "Admin Portal",
    description:
      "Manage users, verify professionals and monitor the KaamSetu platform.",
    detail: "Restricted administrator access",
    icon: ShieldCheck,
    path: "/login?portal=admin",
  },
];

export default function PortalSelect() {
  return (
    <main className="min-h-screen bg-[#080d11] text-white px-5 py-12">
      <div className="max-w-6xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 mb-16">
          <span className="w-10 h-10 rounded-xl bg-teal-400 text-black
            grid place-items-center font-black text-xl">
            K
          </span>
          <span className="text-xl font-bold">
            KaamSetu<span className="text-teal-400">.</span>
          </span>
        </Link>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-teal-400
            text-xs font-bold tracking-[0.2em] uppercase mb-5">
            <Sparkles size={15} />
            Your neighbourhood, connected
          </div>

          <h1 className="text-4xl md:text-5xl font-black mb-5">
            Choose Your <span className="text-teal-400">Portal</span>
          </h1>

          <p className="text-slate-400 leading-7">
            Select how you want to access KaamSetu.
            Each portal has its own dedicated workspace.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {portals.map((portal) => {
            const Icon = portal.icon;

            return (
              <Link
                key={portal.title}
                to={portal.path}
                className="group rounded-3xl border border-white/10
                  bg-[#10171d] p-7 hover:border-teal-400/60
                  hover:bg-[#13211f] transition-all duration-300
                  hover:-translate-y-2"
              >
                <div className="w-14 h-14 rounded-2xl bg-teal-400/10
                  text-teal-400 grid place-items-center mb-7
                  group-hover:bg-teal-400 group-hover:text-black
                  transition-all">
                  <Icon size={27} />
                </div>

                <p className="text-xs uppercase tracking-widest
                  text-teal-400 font-bold mb-3">
                  {portal.detail}
                </p>

                <h2 className="text-2xl font-bold mb-4">
                  {portal.title}
                </h2>

                <p className="text-sm text-slate-400 leading-7 min-h-20">
                  {portal.description}
                </p>

                <div className="flex items-center gap-2 mt-8
                  text-teal-400 font-semibold">
                  Continue
                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-2 transition-transform"
                  />
                </div>
              </Link>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-600 mt-12">
          © 2026 KaamSetu. Made for your neighbourhood.
        </p>
      </div>
    </main>
  );
}