import { useState } from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { motion } from "motion/react";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  BriefcaseBusiness,
  ArrowLeft,
} from "lucide-react";

import { authAPI } from "../services/api";

const portalConfig = {
  customer: {
    role: "user",
    title: "Customer Login",
    description: "Book trusted local professionals.",
    dashboard: "/customer/home",
    icon: UserRound,
  },

  professional: {
    role: "provider",
    title: "Professional Login",
    description: "Manage your bookings, jobs and earnings.",
    dashboard: "/provider/dashboard",
    icon: BriefcaseBusiness,
  },

  admin: {
    role: "admin",
    title: "Admin Login",
    description: "Secure access to KaamSetu administration.",
    dashboard: "/admin/dashboard",
    icon: ShieldCheck,
  },
};

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const portal = searchParams.get("portal") || "customer";

  const validPortal = Object.prototype.hasOwnProperty.call(
    portalConfig,
    portal
  );

  const config = validPortal
    ? portalConfig[portal]
    : portalConfig.customer;

  const PortalIcon = config.icon;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError(false);

    if (!validPortal) {
      setError(true);
      setMessage("Invalid portal. Please select a valid portal.");
      return;
    }

    if (!email.trim() || !password) {
      setError(true);
      setMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);

    sessionStorage.removeItem("kaamsetu_token");
    sessionStorage.removeItem("kaamsetu_user");

    try {
      const data = await authAPI.login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (
        !data.token ||
        !(data.user?.id || data.user?._id) ||
        !data.user?.role
      ) {
        throw new Error("Invalid login response from server.");
      }

      const actualRole = data.user.role;

      // Validate account role against selected portal

      if (actualRole !== config.role) {
        throw new Error(
          `Access Denied! This account is not authorized for the ${portal} portal.`
        );
      }

      // Save authenticated session

      sessionStorage.setItem(
        "kaamsetu_token",
        data.token
      );

      sessionStorage.setItem(
        "kaamsetu_user",
        JSON.stringify(data.user)
      );

      // Redirect to the correct dashboard

      navigate(config.dashboard, {
        replace: true,
      });

    } catch (err) {
      setError(true);

      setMessage(
        err.message || "Login failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090d12] px-4 py-8 text-white sm:px-8">

      {/* Background effects */}

      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-teal-500/10 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className="relative grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#0d1218] shadow-2xl shadow-black/40 lg:min-h-[690px] lg:grid-cols-2"
      >

        {/* Left Section */}

        <section className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#101d20] via-[#091211] to-[#07100f] p-7 sm:p-10 lg:p-12">

          <div className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full border border-teal-400/10" />

          <div className="pointer-events-none absolute -right-10 top-20 h-44 w-44 rounded-full border border-teal-400/10" />

          {/* Logo */}

          <Link
            to="/"
            className="relative flex w-fit items-center gap-3"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-300 to-emerald-500 text-xl font-black text-slate-950">
              K
            </span>

            <span className="text-xl font-extrabold tracking-tight">
              KaamSetu
              <span className="text-teal-400">.</span>
            </span>
          </Link>

          {/* Left side content */}

          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="relative my-10 lg:my-0"
          >

            <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-teal-300">
              <Sparkles size={15} />
              Your neighbourhood, connected
            </p>

            <h1 className="text-4xl font-black leading-[1.06] tracking-[-0.05em] sm:text-5xl xl:text-6xl">

              {portal === "professional" ? (
                <>
                  GROW YOUR
                  <br />
                  BUSINESS
                  <br />
                  <span className="bg-gradient-to-r from-teal-300 via-emerald-300 to-slate-500 bg-clip-text text-transparent">
                    WITH KAAMSETU.
                  </span>
                </>
              ) : portal === "admin" ? (
                <>
                  MANAGE.
                  <br />
                  MONITOR.
                  <br />
                  <span className="bg-gradient-to-r from-teal-300 via-emerald-300 to-slate-500 bg-clip-text text-transparent">
                    CONTROL.
                  </span>
                </>
              ) : (
                <>
                  LET&apos;S CONNECT
                  <br />
                  WITH YOUR
                  <br />
                  <span className="bg-gradient-to-r from-teal-300 via-emerald-300 to-slate-500 bg-clip-text text-transparent">
                    LOCAL EXPERTS.
                  </span>
                </>
              )}

            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-slate-400 sm:text-base">

              {portal === "professional"
                ? "Connect with customers, accept service requests, manage your jobs and grow your earnings."
                : portal === "admin"
                ? "Manage customers, verify professionals, monitor bookings and maintain platform security."
                : "Find trusted local professionals and make everyday service problems easier to solve."}

            </p>

          </motion.div>

          {/* Security information */}

          <div className="relative flex items-center gap-3 border-t border-white/10 pt-5">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-400/10 text-teal-300">
              <ShieldCheck size={22} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-200">
                Account-based access
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Sign in using your authorized account
              </p>
            </div>

          </div>

        </section>

        {/* Right Section */}

        <section className="flex items-center justify-center bg-[#0c1016] px-6 py-10 sm:px-10 lg:px-12">

          <div className="w-full max-w-md">

            {/* Change portal */}

            <Link
              to="/portal"
              className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-teal-300"
            >
              <ArrowLeft size={16} />
              Change Portal
            </Link>

            {/* Login heading */}

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="mb-8 text-center"
            >

              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-300/20 bg-teal-300/10 text-teal-300">

                <PortalIcon size={28} />

              </div>

              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">

                {config.title}

              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">

                {config.description}

              </p>

            </motion.div>

            {/* Login Form */}

            <motion.form
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              onSubmit={handleSubmit}
              className="rounded-3xl border border-white/10 bg-white/[0.025] p-5 shadow-xl shadow-black/10 sm:p-7"
            >

              {/* Selected Portal */}

              <div className="mb-7 rounded-full border border-teal-400/20 bg-teal-400/[0.06] p-1">

                <div className="rounded-full border border-teal-400/70 px-4 py-2.5 text-center text-sm font-semibold text-teal-300">

                  <PortalIcon
                    className="mr-2 inline-block"
                    size={16}
                  />

                  {portal === "professional"
                    ? "Professional Account"
                    : portal === "admin"
                    ? "Administrator Account"
                    : "Customer Account"}

                </div>

              </div>

              {/* Email */}

              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                Email address
              </label>

              <div className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-black/20 px-4 transition focus-within:border-teal-400 focus-within:ring-4 focus-within:ring-teal-400/10">

                <Mail
                  size={19}
                  className="shrink-0 text-slate-500 group-focus-within:text-teal-300"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  required
                  className="w-full min-w-0 bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600"
                />

              </div>

              {/* Password */}

              <label
                htmlFor="password"
                className="mb-2 mt-6 block text-sm font-medium text-slate-200"
              >
                Password
              </label>

              <div className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-black/20 px-4 transition focus-within:border-teal-400 focus-within:ring-4 focus-within:ring-teal-400/10">

                <LockKeyhole
                  size={19}
                  className="shrink-0 text-slate-500 group-focus-within:text-teal-300"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  required
                  className="w-full min-w-0 bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="shrink-0 text-slate-500 transition hover:text-teal-300"
                >

                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}

                </button>

              </div>

              {/* Error message */}

              {message && (

                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className={`mt-5 rounded-xl border p-3 text-sm leading-6 ${
                    error
                      ? "border-red-500/30 bg-red-500/10 text-red-300"
                      : "border-teal-400/30 bg-teal-400/10 text-teal-200"
                  }`}
                >

                  {message}

                </motion.div>

              )}

              {/* Sign In Button */}

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                disabled={loading || !validPortal}
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-400 px-5 py-4 text-sm font-extrabold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading
                  ? "Signing in..."
                  : portal === "admin"
                  ? "Admin Sign In"
                  : portal === "professional"
                  ? "Professional Sign In"
                  : "Customer Sign In"}

                {!loading && <ArrowRight size={18} />}

              </motion.button>

              {/* Registration - Not available for Admin */}

              {portal !== "admin" && validPortal && (

                <p className="mt-6 text-center text-sm text-slate-400">

                  New to KaamSetu?{" "}

                  <Link
                    to={`/register?portal=${portal}`}
                    className="font-bold text-teal-300 transition hover:text-teal-200"
                  >
                    Create an account
                  </Link>

                </p>

              )}

              {/* Admin security notice */}

              {portal === "admin" && (

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">

                  <ShieldCheck size={16} />

                  Restricted administrator access only

                </div>

              )}

            </motion.form>

            {/* Footer */}

            <p className="mt-7 text-center text-xs text-slate-600">

              © {new Date().getFullYear()} KaamSetu.
              Made for your neighbourhood.

            </p>

          </div>

        </section>

      </motion.div>

    </main>
  );
}