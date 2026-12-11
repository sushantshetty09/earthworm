import { Camera, Leaf, ShieldCheck, History, ScanLine, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { ButtonLink } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const STEPS = [
  { icon: Camera, title: 'Take a photo', text: 'Upload a picture or use your phone camera. One leaf or fruit, up close.' },
  { icon: ScanLine, title: 'AI checks it', text: 'Our AI looks for signs of disease in a few seconds.' },
  { icon: ShieldCheck, title: 'Know what to do', text: 'See the disease name, symptoms, and how to treat and prevent it.' },
];

const CROPS = ['Tomato', 'Potato', 'Apple', 'Grape', 'Corn', 'Pepper', 'Rice', 'Wheat', 'Mango', 'Banana', 'Citrus', 'Chilli'];

export default function Landing() {
  const { user } = useAuth();
  const cta = user ? { to: '/scan', label: 'Start a scan' } : { to: '/register', label: 'Get started, it is free' };

  return (
    <div className="overflow-x-hidden">
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav aria-label="Account" className="flex items-center gap-2">
          {user ? (
            <ButtonLink to="/dashboard" variant="secondary">Dashboard</ButtonLink>
          ) : (
            <>
              <Link to="/login" className="flex min-h-[48px] items-center rounded-xl px-4 font-semibold text-forest-800 hover:bg-forest-50">Log in</Link>
              <ButtonLink to="/register" className="hidden sm:inline-flex">Sign up</ButtonLink>
            </>
          )}
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-6 lg:grid-cols-[1.05fr_1fr] lg:pt-12" aria-labelledby="hero-title">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-forest-100 px-3 py-1 text-sm font-semibold text-forest-800">
              <Sprout className="h-4 w-4" aria-hidden="true" /> AI plant doctor for farmers
            </p>
            <h1 id="hero-title" className="mt-5 font-display text-4xl font-extrabold leading-[1.08] text-stone-900 sm:text-5xl lg:text-6xl">
              Spot crop disease <span className="relative whitespace-nowrap text-forest-700">early<svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" aria-hidden="true"><path d="M2 9c50-6 146-8 196-2" stroke="#4ADE80" strokeWidth="5" fill="none" strokeLinecap="round" /></svg></span>,
              save your harvest.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-stone-600">
              Take a photo of a leaf or fruit. EARTHWORM tells you if it is healthy or sick, how sure it is, and simple steps to treat and prevent the problem.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to={cta.to} className="px-7 text-lg">{cta.label}</ButtonLink>
              <a href="#how" className="inline-flex min-h-[48px] items-center rounded-xl px-5 font-semibold text-forest-800 hover:bg-forest-50">How it works</a>
            </div>
          </div>

          {/* Photo collage with a "scan" overlay */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
            <div className="absolute -left-6 -top-6 h-40 w-40 rounded-full bg-forest-300/40 blur-3xl" />
            <div className="absolute -bottom-8 right-0 h-40 w-40 rounded-full bg-earth-300/40 blur-3xl" />
            <div className="relative grid grid-cols-5 grid-rows-6 gap-3" style={{ height: 'min(110vw, 460px)' }}>
              <div className="relative col-span-3 row-span-6 overflow-hidden rounded-3xl shadow-lift">
                <img src="/img1.jpeg" alt="" className="h-full w-full object-cover" fetchpriority="high" />
                <div className="absolute inset-6 rounded-2xl border-2 border-dashed border-white/70" />
                <div className="absolute inset-x-6 top-6 h-0.5 animate-scan bg-forest-400 shadow-[0_0_18px_4px_rgba(74,222,128,0.7)]" style={{ '--scan-distance': 'calc(min(110vw, 460px) - 48px)' }} />
              </div>
              <div className="col-span-2 row-span-3 overflow-hidden rounded-3xl shadow-soft"><img src="/img2.jpeg" alt="" className="h-full w-full object-cover" loading="lazy" /></div>
              <div className="col-span-2 row-span-3 overflow-hidden rounded-3xl shadow-soft"><img src="/img4.jpeg" alt="" className="h-full w-full object-cover" loading="lazy" /></div>
            </div>
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lift sm:left-8">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-green-100 text-green-700"><Leaf className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-semibold text-stone-900">Healthy fig</p>
                <p className="text-xs text-stone-500">94% sure</p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-stone-200/70 bg-white/70 py-16" aria-labelledby="how-title">
          <div className="mx-auto max-w-6xl px-4">
            <h2 id="how-title" className="font-display text-3xl font-bold text-stone-900">Three simple steps</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="relative rounded-2xl bg-cream p-6 ring-1 ring-stone-900/5">
                  <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-forest-100">{i + 1}</span>
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-forest-700 text-white"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-stone-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Crops + history */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2" aria-labelledby="crops-title">
          <div>
            <h2 id="crops-title" className="font-display text-3xl font-bold text-stone-900">Works with many crops</h2>
            <p className="mt-3 text-stone-600">Leaves and fruits of vegetables, fruit trees and field crops.</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {CROPS.map((c) => <li key={c} className="rounded-full bg-white px-4 py-2 font-medium text-stone-700 ring-1 ring-stone-200">{c}</li>)}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-forest-800 p-8 text-white">
            <img src="/img5.jpeg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" loading="lazy" />
            <div className="relative">
              <History className="h-8 w-8 text-forest-300" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-bold">Every scan is saved</h2>
              <p className="mt-2 max-w-sm text-forest-100">Look back at past results any time and see which diseases show up most on your farm.</p>
              <ButtonLink to={cta.to} variant="secondary" className="mt-6">{cta.label}</ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-stone-500 sm:flex-row">
          <Logo className="scale-90" />
          <p>Advice is general. For severe cases, talk to your local agricultural officer.</p>
        </div>
      </footer>
    </div>
  );
}
