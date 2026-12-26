"use client";

import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Facebook,
  Headphones,
  Instagram,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "Is there a free trial?",
    answer:
      "Yes. Every plan includes a 7-day free trial. Your subscription begins billing after the trial period ends.",
  },
  {
    question: "What happens after I subscribe?",
    answer:
      "After your payment is successfully verified, your subscription becomes active. You can then complete your business setup and configure the AI employee using your company information, services, rules, and customer workflow.",
  },
  {
    question: "What are Voice AI minutes?",
    answer:
      "Voice AI minutes are the monthly calling minutes included with Business and Pro plans. Starter does not include Voice AI. Additional voice minutes can be purchased when your included balance is used.",
  },
  {
    question: "Can I upgrade my plan?",
    answer:
      "Yes. You can move to a higher plan when your business needs more automation, voice minutes, calling features, or advanced AI capabilities.",
  },
  {
    question: "Which channels can Smart Cleaning Desk handle?",
    answer:
      "The platform is designed to help cleaning businesses manage customer conversations across WhatsApp, Instagram, and Facebook, depending on the connected services and account configuration.",
  },
  {
    question: "Is Smart Cleaning Desk built for cleaning companies?",
    answer:
      "Yes. The platform is designed specifically around cleaning-business workflows such as lead capture, customer questions, service information, follow-ups, appointments, and customer management.",
  },
];

const starterFeatures = [
  "AI Customer Messaging",
  "3,000 AI Replies / Month",
  "Lead Capture",
  "Customer Inbox",
  "Business Knowledge & FAQs",
  "Conversation History",
];

const businessFeatures = [
  "Everything in Starter",
  "AI Voice Receptionist",
  "6,000 AI Replies / Month",
  "200 Voice Minutes / Month",
  "Appointment Booking",
  "Automated Lead Follow-Ups",
];

const proFeatures = [
  "Everything in Business",
  "Dedicated Business Phone Number",
  "15,000 AI Replies / Month",
  "500 Voice Minutes / Month",
  "Advanced Call Handling",
  "Custom Booking & AI Rules",
];

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-violet-300">
        <Check className="h-3.5 w-3.5" />
      </span>

      <span className="text-sm leading-6 text-slate-300">{children}</span>
    </li>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="mb-4 inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-300">
        {eyebrow}
      </div>

      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
        {title}
      </h2>

      <p className="mt-5 text-lg leading-8 text-slate-400">
        {description}
      </p>
    </div>
  );
}

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });

  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-slate-100 selection:bg-blue-500 selection:text-white">
      <style jsx global>{`
        @keyframes scd-float { 0%,100% { transform: translate3d(0,0,0) rotateY(-13deg) rotateX(5deg); } 50% { transform: translate3d(0,-16px,18px) rotateY(-9deg) rotateX(2deg); } }
        @keyframes scd-robot { 0%,100% { transform: translate3d(0,0,0) rotateY(12deg) rotateX(-5deg); } 50% { transform: translate3d(0,-13px,22px) rotateY(18deg) rotateX(-1deg); } }
        @keyframes scd-pulse { 0%,100% { opacity:.45; filter:blur(32px); } 50% { opacity:.9; filter:blur(48px); } }
        .scd-dashboard-float { animation: scd-float 7s ease-in-out infinite; transform-style:preserve-3d; will-change:transform; }
        .scd-robot-float { animation: scd-robot 5.5s ease-in-out infinite; transform-style:preserve-3d; will-change:transform; }
        .scd-glow-pulse { animation: scd-pulse 4s ease-in-out infinite; }
        .scd-hero-scene { transform-style:preserve-3d; }
        .scd-hero-scene:hover .scd-dashboard-float { animation-duration:3.5s; }
        .scd-hero-scene:hover .scd-robot-float { animation-duration:3s; }
        .scd-3d-card { position:relative; isolation:isolate; transform:perspective(1000px) translateZ(0); transform-style:preserve-3d; transition:transform .35s ease,border-color .35s ease,box-shadow .35s ease; box-shadow:0 18px 45px rgba(1,8,30,.35),inset 0 1px 0 rgba(255,255,255,.08); }
        .scd-3d-card:before { content:""; position:absolute; inset:0; z-index:-1; border-radius:inherit; background:linear-gradient(135deg,rgba(59,130,246,.13),transparent 42%,rgba(139,92,246,.13)); opacity:.8; pointer-events:none; }
        .scd-3d-card:hover { transform:perspective(1000px) translateY(-8px) rotateX(2deg) rotateY(-1deg); border-color:rgba(129,140,248,.65); box-shadow:0 28px 65px rgba(37,99,235,.18),0 0 28px rgba(139,92,246,.10),inset 0 1px 0 rgba(255,255,255,.12); }
        .scd-3d-icon { display:inline-flex; align-items:center; justify-content:center; border:1px solid rgba(147,197,253,.24); background:linear-gradient(145deg,rgba(59,130,246,.25),rgba(124,58,237,.14)); box-shadow:0 10px 24px rgba(37,99,235,.18),inset 0 1px 0 rgba(255,255,255,.15); transform:translateZ(22px); }
        .scd-3d-section { position:relative; background:radial-gradient(ellipse at 12% 15%,rgba(37,99,235,.10),transparent 36%),radial-gradient(ellipse at 88% 80%,rgba(124,58,237,.10),transparent 38%),linear-gradient(180deg,#070d20,#080d1e 55%,#090d20); }
        @media (prefers-reduced-motion: reduce) { .scd-3d-card { transition:none; } .scd-3d-card:hover { transform:none; } }
        @media (prefers-reduced-motion: reduce) { .scd-dashboard-float,.scd-robot-float,.scd-glow-pulse { animation:none !important; } }
      `}</style>
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-violet-600/30">
              <Sparkles className="h-5 w-5" />
            </div>

            <span className="text-lg font-black tracking-tight text-white">
              Smart Cleaning Desk
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              How It Works
            </a>

            <a
              href="#pricing"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              Pricing
            </a>

            <a
              href="#faq"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-sm font-semibold text-slate-300 hover:text-white sm:inline-flex"
            >
              Log In
            </Link>

            <Link
              href="/signup?plan=starter"
              className="inline-flex h-10 items-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 text-sm font-bold text-white transition hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-600/25"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#050816] via-[#0b1230] to-[#160b32]">
        <div className="pointer-events-none absolute -right-40 top-10 -z-10 h-[560px] w-[560px] rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600/15 blur-[110px]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_18%,rgba(99,102,241,0.30),transparent_42%),radial-gradient(ellipse_at_18%_78%,rgba(139,92,246,0.20),transparent_38%),radial-gradient(ellipse_at_50%_50%,rgba(37,99,235,0.10),transparent_65%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:px-8 lg:py-28">
          <div className="relative z-10">
            <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-500/35 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300 sm:px-4 sm:text-sm">
              <Sparkles className="h-4 w-4 shrink-0" />
              AI receptionist for cleaning businesses
            </div>
            <h1 className="max-w-3xl text-[2.65rem] font-black leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Never Miss a
              <span className="block">Cleaning Lead.</span>
              <span className="mt-2 block text-violet-300">Let AI Handle It.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:mt-7 sm:text-xl sm:leading-8">
              Answer calls and messages, capture new leads, and book more cleaning jobs — even while your team is working.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
              <Link href="/signup?plan=starter" className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-xl shadow-violet-600/30 transition hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 sm:h-13 sm:px-7">
                Start Free 7-Day Trial <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <a href="#pricing" className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/60 px-6 text-sm font-bold text-white transition hover:bg-slate-800 sm:h-13 sm:px-7">
                Explore Pricing
              </a>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400 sm:mt-8 sm:text-sm">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-violet-300" />7 Days Free — No Credit Card Needed</div>
              <div className="flex items-center gap-2"><Zap className="h-4 w-4 text-violet-300" />Built for cleaning teams</div>
            </div>
          </div>

          <div
            className="scd-hero-scene relative mx-auto w-full max-w-[590px] [perspective:1400px] transition-transform duration-300 ease-out"
            onPointerMove={(event) => {
              if (event.pointerType === "touch") return;
              const rect = event.currentTarget.getBoundingClientRect();
              const x = (event.clientX - rect.left) / rect.width - 0.5;
              const y = (event.clientY - rect.top) / rect.height - 0.5;
              setHeroTilt({ x: Math.max(-1, Math.min(1, y)), y: Math.max(-1, Math.min(1, x)) });
            }}
            onPointerLeave={() => setHeroTilt({ x: 0, y: 0 })}
            style={{ transform: `rotateX(${heroTilt.x * -5}deg) rotateY(${heroTilt.y * 7}deg)` }}
          >
            <div className="scd-glow-pulse absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/25 blur-[90px]" />
            <div className="absolute left-1/2 top-[58%] h-12 w-[75%] -translate-x-1/2 rounded-[50%] bg-blue-500/30 blur-2xl" />
            <div className="relative min-h-[420px] sm:min-h-[500px]">
              <div className="scd-dashboard-float absolute right-1 top-10 w-[78%] rotate-[7deg] rounded-[28px] border border-violet-300/60 bg-gradient-to-br from-blue-300/25 via-[#10234d]/95 to-[#080f25] p-3 shadow-[0_25px_90px_rgba(0,80,255,0.25)] [transform:rotateY(-13deg)_rotateX(5deg)] sm:right-0 sm:top-8 sm:p-4">
                <div className="rounded-[20px] border border-white/10 bg-[#08132c]/95 p-4 sm:p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4"><div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white"><Sparkles className="h-4 w-4" /></span><span className="text-xs font-extrabold text-white sm:text-sm">Smart Cleaning Desk</span></div><span className="h-2 w-12 rounded-full bg-blue-300/20" /></div>
                  <div className="mt-4 grid grid-cols-[42px_1fr] gap-3"><div className="flex flex-col gap-3 rounded-xl bg-white/[0.04] p-2 text-indigo-300"><span className="rounded-lg bg-blue-500/25 p-2"><Users className="h-4 w-4" /></span><Calendar className="mx-auto h-4 w-4" /><MessageCircle className="mx-auto h-4 w-4" /><Phone className="mx-auto h-4 w-4" /></div><div className="space-y-3">
                    {[{name:"New Leads",value:"24",growth:"+42%",color:"text-emerald-300",icon:Users},{name:"Bookings",value:"18",growth:"+36%",color:"text-violet-300",icon:Calendar},{name:"Messages",value:"67",growth:"+28%",color:"text-indigo-300",icon:MessageCircle}].map((item)=><div key={item.name} className="flex items-center justify-between rounded-xl border border-white/10 bg-gradient-to-r from-white/[0.09] to-white/[0.025] p-3 shadow-lg sm:p-4"><div className="flex items-center gap-3"><span className={`rounded-lg bg-white/10 p-2 ${item.color}`}><item.icon className="h-4 w-4" /></span><div><p className="text-[10px] text-slate-400 sm:text-xs">{item.name}</p><p className="mt-0.5 text-xl font-black text-white sm:text-2xl">{item.value}</p></div></div><span className={`text-[10px] font-bold ${item.color} sm:text-xs`}>{item.growth} ↗</span></div>)}
                  </div></div>
                </div>
              </div>
              <div className="scd-robot-float absolute bottom-8 left-0 z-20 flex h-[190px] w-[190px] items-center justify-center rounded-[42%] border border-cyan-200/60 bg-gradient-to-br from-white via-blue-100 to-blue-500 shadow-[0_0_45px_rgba(34,160,255,0.65),inset_-14px_-18px_35px_rgba(17,75,190,0.35)] [transform:rotateY(12deg)_rotateX(-5deg)] sm:bottom-9 sm:left-2 sm:h-[230px] sm:w-[230px]">
                <div className="absolute inset-[12%] rounded-[42%] border border-white/70 bg-gradient-to-br from-[#0c1a3d] via-[#07112a] to-[#020817] shadow-[inset_0_0_35px_rgba(30,130,255,0.55)]" />
                <div className="relative z-10 flex flex-col items-center"><div className="mb-5 flex gap-5 sm:gap-7"><span className="h-5 w-7 rounded-full bg-cyan-300 shadow-[0_0_18px_#22d3ee] sm:h-7 sm:w-9" /><span className="h-5 w-7 rounded-full bg-cyan-300 shadow-[0_0_18px_#22d3ee] sm:h-7 sm:w-9" /></div><div className="h-3 w-9 rounded-b-full border-b-[4px] border-cyan-300 sm:w-12" /><span className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-200/60 bg-gradient-to-br from-blue-400 to-blue-700 text-white shadow-[0_0_25px_rgba(37,99,235,0.8)] sm:h-14 sm:w-14"><Sparkles className="h-7 w-7" /></span></div>
                <span className="absolute -right-4 top-12 h-12 w-5 rounded-full border border-cyan-100/80 bg-gradient-to-b from-blue-100 to-blue-500 shadow-lg sm:-right-6 sm:h-16 sm:w-7" /><span className="absolute -left-4 top-12 h-12 w-5 rounded-full border border-cyan-100/80 bg-gradient-to-b from-blue-100 to-blue-500 shadow-lg sm:-left-6 sm:h-16 sm:w-7" />
              </div>
              <div className="absolute bottom-0 left-[18%] h-7 w-[55%] rounded-[50%] border border-cyan-200/80 bg-gradient-to-r from-blue-900 via-cyan-400 to-blue-900 shadow-[0_0_35px_rgba(34,211,238,0.65)]" />
              <div className="absolute bottom-[-12px] left-[23%] h-6 w-[45%] rounded-b-full bg-blue-500/40 blur-xl" />
              <div className="absolute bottom-[42%] left-[3%] h-3 w-3 rounded-full bg-cyan-200 shadow-[0_0_25px_8px_rgba(34,211,238,0.45)]" />
            </div>
            <div className="absolute -bottom-1 right-0 rounded-2xl border border-violet-300/25 bg-[#0a1632]/85 px-4 py-3 shadow-2xl backdrop-blur-xl sm:right-2"><div className="flex items-center gap-2 text-xs font-bold text-white"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />AI Employee Online</div><p className="mt-1 text-[10px] text-slate-400">Ready to help your next customer</p></div>
          </div>
        </div>
      </section>

      {/* Channels */}
      <section className="border-y border-slate-800/80 bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-sm">
              <Instagram className="h-6 w-6 text-pink-400" />
              <span className="font-semibold text-slate-200">Instagram</span>
            </div>

            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-sm">
              <Facebook className="h-6 w-6 text-violet-300" />
              <span className="font-semibold text-slate-200">Facebook</span>
            </div>

            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-sm">
              <MessageCircle className="h-6 w-6 text-emerald-400" />
              <span className="font-semibold text-slate-200">WhatsApp</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scd-3d-section py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Everything in One Place"
            title="Run customer communication smarter"
            description="Let AI handle customer conversations, qualify leads, answer calls, collect job details, follow up, and move customers toward booked appointments."
          />

          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: MessageCircle,
                title: "AI Customer Messaging",
                description:
                  "Help manage customer questions and conversations across connected messaging channels.",
              },
              {
                icon: Phone,
                title: "AI Voice Receptionist",
                description:
                  "Let your AI receptionist answer calls, collect customer details, handle common questions, and help move callers toward a booking.",
              },
              {
                icon: Users,
                title: "Lead Management",
                description:
                  "Capture customer information, organize leads, and keep conversations connected to customers.",
              },
              {
                icon: Calendar,
                title: "Appointment Booking",
                description:
                  "Collect the details needed for a cleaning, check availability, and move qualified customers toward the right appointment.",
              },
              {
                icon: Clock,
                title: "Automated Follow-Ups",
                description:
                  "Automatically follow up with leads so opportunities do not disappear when you are busy running the business.",
              },
              {
                icon: Headphones,
                title: "Customer Support Tools",
                description:
                  "Keep important customer information and conversation history organized in one place.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-800 bg-slate-900/60 p-7 shadow-lg transition hover:border-slate-700"
                >
                  <div className="scd-3d-icon mb-5 flex h-14 w-14 rounded-2xl text-violet-200">
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="text-xl font-bold text-white">
                    {item.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scd-3d-section border-t border-indigo-400/10 py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Simple Workflow"
            title="From customer message to booked job"
            description="From the first customer message or phone call to qualification, scheduling, and follow-up, Smart Cleaning Desk keeps the workflow connected."
          />

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Capture the Lead",
                description:
                  "Customer conversations and inquiries can be organized so important lead information is not lost.",
              },
              {
                number: "02",
                title: "Engage & Qualify",
                description:
                  "Use AI messaging, follow-ups, customer information collection, and qualification tools.",
              },
              {
                number: "03",
                title: "Book & Manage",
                description:
                  "Move qualified customers toward appointments while keeping customer information organized.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="scd-3d-card rounded-3xl border border-indigo-400/15 bg-gradient-to-br from-[#142044]/80 to-[#0b1028]/95 p-8"
              >
                <div className="mb-6 text-5xl font-black text-blue-500/20">
                  {step.number}
                </div>

                <h3 className="text-2xl font-bold text-white">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="scd-3d-section border-t border-indigo-400/10 py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Simple Pricing"
            title="Choose the AI employee for your business"
            description="Start with customer messaging, add Voice AI when you need it, or unlock the full receptionist experience with Pro."
          />

          <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3 lg:gap-7">
            <div className="scd-3d-card flex h-full flex-col rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-[#142044] via-[#0b1530] to-[#171033] p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-400">Starter</p>
                  <h3 className="mt-2 text-2xl font-black text-white">
                    Customer Messaging
                  </h3>
                </div>
                <div className="scd-3d-icon flex h-12 w-12 shrink-0 rounded-2xl text-violet-200">
                  <MessageCircle className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-4 min-h-[56px] text-sm leading-6 text-slate-400">
                Capture and manage customer conversations across your main messaging channels.
              </p>

              <div className="mt-6">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-500 line-through">$69</span>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">29% OFF</span>
                </div>
                <div className="flex items-end gap-1">
                  <span className="text-5xl font-black tracking-tight text-white">$49</span>
                  <span className="mb-2 text-sm text-slate-400">/month</span>
                </div>
                <p className="mt-2 text-xs font-medium text-emerald-300">Limited-time launch offer</p>
              </div>

              <Link
                href="/signup?plan=starter"
                className="mt-7 flex h-12 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-5 text-sm font-bold text-white transition hover:bg-slate-700"
              >
                Choose Starter
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>

              <div className="mt-7 border-t border-slate-800 pt-6">
                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Includes
                </p>
                <ul className="space-y-3">
                  {starterFeatures.map((feature) => (
                    <CheckItem key={feature}>{feature}</CheckItem>
                  ))}
                </ul>
              </div>
            </div>

            <div className="scd-3d-card relative flex h-full flex-col rounded-3xl border border-violet-400/60 bg-gradient-to-br from-[#1b2b5a] via-[#101b3d] to-[#24134a] p-7 shadow-2xl ring-2 ring-violet-500/20">
              <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-indigo-600/25">
                Most Popular
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-violet-300">Business</p>
                  <h3 className="mt-2 text-2xl font-black text-white">
                    AI Voice Receptionist
                  </h3>
                </div>
                <div className="scd-3d-icon flex h-12 w-12 shrink-0 rounded-2xl text-violet-200">
                  <Phone className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-4 min-h-[56px] text-sm leading-6 text-slate-400">
                Add Voice AI, appointment booking, qualification, quotes, and automated follow-ups.
              </p>

              <div className="mt-6">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-500 line-through">$149</span>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">34% OFF</span>
                </div>
                <div className="flex items-end gap-1">
                  <span className="text-5xl font-black tracking-tight text-white">$99</span>
                  <span className="mb-2 text-sm text-slate-400">/month</span>
                </div>
                <p className="mt-2 text-xs font-medium text-emerald-300">Limited-time launch offer</p>
              </div>

              <Link
                href="/signup?plan=business"
                className="mt-7 flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500"
              >
                Choose Business
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>

              <div className="mt-7 border-t border-slate-800 pt-6">
                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Includes
                </p>
                <ul className="space-y-3">
                  {businessFeatures.map((feature) => (
                    <CheckItem key={feature}>{feature}</CheckItem>
                  ))}
                </ul>
              </div>
            </div>

            <div className="scd-3d-card flex h-full flex-col rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-[#142044] via-[#0b1530] to-[#171033] p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-400">Pro</p>
                  <h3 className="mt-2 text-2xl font-black text-white">
                    Full AI Receptionist
                  </h3>
                </div>
                <div className="scd-3d-icon flex h-12 w-12 shrink-0 rounded-2xl text-violet-200">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-4 min-h-[56px] text-sm leading-6 text-slate-400">
                Advanced calling, custom booking rules, deeper AI knowledge, and a dedicated business number.
              </p>

              <div className="mt-6">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-500 line-through">$399</span>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">38% OFF</span>
                </div>
                <div className="flex items-end gap-1">
                  <span className="text-5xl font-black tracking-tight text-white">$249</span>
                  <span className="mb-2 text-sm text-slate-400">/month</span>
                </div>
                <p className="mt-2 text-xs font-medium text-emerald-300">Limited-time launch offer</p>
              </div>

              <Link
                href="/signup?plan=pro"
                className="mt-7 flex h-12 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-5 text-sm font-bold text-white transition hover:bg-slate-700"
              >
                Choose Pro
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>

              <div className="mt-7 border-t border-slate-800 pt-6">
                <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Includes
                </p>
                <ul className="space-y-3">
                  {proFeatures.map((feature) => (
                    <CheckItem key={feature}>{feature}</CheckItem>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-slate-800 bg-slate-900/40 px-6 py-5 text-center">
            <p className="text-sm font-semibold text-white">
              Need Voice AI?
              <span className="ml-2 font-normal text-slate-400">
                Starter includes 3,000 AI replies. Business includes 6,000 AI replies and 200 voice minutes, while Pro includes 15,000 AI replies and 500 voice minutes.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="scd-3d-section border-t border-indigo-400/10 py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <div className="mb-5 inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-300">
                Built for Cleaning Businesses
              </div>

              <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
                Your AI employee works while you work.
              </h2>

              <p className="mt-6 text-lg leading-8 text-slate-400">
                Smart Cleaning Desk helps handle customer communication, lead capture,
                follow-ups, bookings, and calls so you can spend more time
                running and growing your cleaning company.
              </p>

              <Link
                href="/signup?plan=business"
                className="mt-8 inline-flex items-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500"
              >
                See Business Plan
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                {
                  icon: MessageCircle,
                  title: "Centralized Conversations",
                  text: "Keep customer conversations organized.",
                },
                {
                  icon: Users,
                  title: "Lead Organization",
                  text: "Track and manage customer opportunities.",
                },
                {
                  icon: Calendar,
                  title: "Booking Workflow",
                  text: "Move qualified leads toward appointments.",
                },
                {
                  icon: Phone,
                  title: "Voice AI",
                  text: "Available on Business and Pro plans.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="scd-3d-card rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-[#142044] to-[#10122f] p-6"
                  >
                    <Icon className="h-7 w-7 text-violet-300" />

                    <h3 className="mt-5 font-bold text-white">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="scd-3d-section border-t border-indigo-400/10 py-24"
      >
        <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="FAQ"
            title="Frequently asked questions"
            description="Everything you need to know before choosing your plan and setting up your AI employee."
          />

          <div className="mt-12 space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className="scd-3d-card overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-[#111d3c] to-[#10122c]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-5 px-6 py-5 text-left transition hover:bg-slate-900/80"
                  >
                    <span className="font-bold text-white">
                      {faq.question}
                    </span>

                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-800 bg-slate-900/30 px-6 pb-6 pt-4">
                      <p className="leading-7 text-slate-400">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {/* Company & Contact */}
      <section className="relative overflow-hidden border-t border-indigo-500/20 bg-gradient-to-b from-slate-950 via-[#08152f] to-slate-950 py-24">
        <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/40 bg-gradient-to-br from-blue-500/25 to-cyan-400/10 text-2xl font-black text-indigo-300 shadow-lg shadow-blue-950/40">
            G
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
            Company &amp; Contact
          </p>
          <h2 className="mt-3 bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-4xl">
            GEARNEST LLC
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Smart Cleaning Desk is a product of GEARNEST LLC.
          </p>
          <div className="mx-auto mt-9 grid max-w-2xl gap-4 sm:grid-cols-2">
            <a
              href="mailto:supportsmartcleaningdesk@gmail.com"
              className="group rounded-2xl border border-blue-400/20 bg-slate-900/70 p-5 text-left shadow-lg shadow-blue-950/20 transition hover:-translate-y-1 hover:border-blue-400/60 hover:bg-blue-950/40"
            >
              <span className="mb-3 inline-flex rounded-lg bg-violet-500/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-300">Email Support</span>
              <span className="block break-all text-sm font-semibold text-white transition group-hover:text-blue-200">supportsmartcleaningdesk@gmail.com</span>
            </a>
            <a
              href="https://www.facebook.com/share/1EqjL3cQHm/?mibextid=wwXIfr"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-sky-400/20 bg-slate-900/70 p-5 text-left shadow-lg shadow-sky-950/20 transition hover:-translate-y-1 hover:border-sky-400/60 hover:bg-sky-950/40"
            >
              <span className="mb-3 inline-flex rounded-lg bg-sky-500/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">Facebook</span>
              <span className="flex items-center justify-between gap-3 text-sm font-semibold text-white transition group-hover:text-sky-200">
                Smart Cleaning Desk
                <span aria-hidden="true" className="text-lg text-sky-300">↗</span>
              </span>
            </a>
          </div>
          <p className="mt-12 text-xs text-slate-500">
            © {new Date().getFullYear()} GEARNEST LLC. All rights reserved.
          </p>
        </div>
      </section>

    </main>
  );
}
