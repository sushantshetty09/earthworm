import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { ButtonLink } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const STEPS = [
  { title: 'Take a photo', text: 'One leaf or one fruit, close up, in daylight. Use your phone camera or pick a photo you already have.' },
  { title: 'Wait a few seconds', text: 'The photo is checked for signs of disease. It usually takes less than half a minute.' },
  { title: 'Read what to do', text: 'You get the disease name, how sure the check is, and plain steps to treat it and stop it spreading.' },
];

const CROPS = ['tomato', 'potato', 'apple', 'grape', 'maize', 'chilli', 'rice', 'wheat', 'mango', 'banana', 'citrus'];

/** A small, honest preview of what a real result looks like. */
function ExampleResult() {
  return (
    <div className="w-64 rounded-lg border border-stone-200 bg-white p-4 shadow-[0_12px_30px_-12px_rgba(41,37,36,0.35)] sm:w-72">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">Example result</p>
      <p className="mt-2 font-display text-xl font-semibold text-stone-900">Fig: healthy</p>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-stone-200">
          <div className="h-full w-[94%] rounded-full bg-green-600" />
        </div>
        <span className="text-sm font-semibold tabular-nums text-stone-800">94%</span>
      </div>
      <p className="mt-3 text-sm leading-snug text-stone-600">No spots or damage found. Keep watering regularly and check leaves weekly.</p>
    </div>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const cta = user ? { to: '/scan', label: 'Check a plant' } : { to: '/register', label: 'Create a free account' };

  return (
    <div className="overflow-x-hidden">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-6">
        <Logo />
        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
          {user ? (
            <ButtonLink to="/dashboard" variant="secondary">My dashboard</ButtonLink>
          ) : (
            <>
              <Link to="/login" className="flex min-h-[44px] items-center rounded-lg px-3 font-medium text-stone-700 hover:text-stone-950 sm:px-4">Log in</Link>
              <ButtonLink to="/register" className="hidden sm:inline-flex">Sign up</ButtonLink>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-10" aria-labelledby="hero-title">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-earth-500">For farmers and home growers</p>
            <h1 id="hero-title" className="mt-4 font-display text-[2.5rem] font-semibold leading-[1.05] text-stone-900 sm:text-5xl lg:text-[3.6rem]">
              Find out what is wrong with your crop from one photo.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-stone-600">
              Spots on the leaves? Fruit going soft? Take a picture and EARTHWORM tells you what the problem is likely to be and what you can do about it.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink to={cta.to} className="text-lg">{cta.label}</ButtonLink>
              <a href="#how" className="inline-flex min-h-[48px] items-center justify-center gap-1.5 px-2 font-medium text-forest-800 underline decoration-forest-300 decoration-2 underline-offset-[6px] hover:decoration-forest-600">
                See how it works
              </a>
            </div>
            <p className="mt-5 text-sm text-stone-500">Free to use. Works on any phone with a camera.</p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <img src="/img1.jpeg" alt="Ripe figs, one cut open, resting on a large green fig leaf" width="900" height="1100"
              className="aspect-[4/5] w-full rounded-lg object-cover sm:aspect-[5/4] lg:aspect-[4/5]" fetchpriority="high" />
            <div className="absolute -bottom-8 right-3 sm:-left-8 sm:right-auto">
              <ExampleResult />
            </div>
          </div>
        </section>

        <section id="how" className="border-t border-stone-200 py-16 lg:py-24" aria-labelledby="how-title">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 id="how-title" className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">How it works</h2>
            <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
              {STEPS.map(({ title, text }, i) => (
                <li key={title} className="border-t-2 border-stone-900 pt-4">
                  <span className="font-display text-sm font-semibold text-earth-500">Step {i + 1}</span>
                  <h3 className="mt-1 text-xl font-semibold text-stone-900">{title}</h3>
                  <p className="mt-2 leading-relaxed text-stone-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-white py-16 lg:py-24" aria-labelledby="crops-title">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:items-center lg:gap-16">
            <div>
              <h2 id="crops-title" className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">Not just one crop</h2>
              <p className="mt-4 text-lg leading-relaxed text-stone-600">
                It works on vegetables, fruit trees and field crops: {CROPS.join(', ')}, and most other leaves and fruits you can photograph.
              </p>
              <p className="mt-4 leading-relaxed text-stone-600">
                If the photo is too blurry or too far away, it says so instead of guessing, and tells you how to take a better one.
              </p>
            </div>
            <div className="grid grid-cols-5 gap-3">
              <img src="/img4.jpeg" alt="A ripe mango held in a hand" loading="lazy" width="600" height="800"
                className="col-span-3 aspect-[3/4] w-full rounded-lg object-cover" />
              <div className="col-span-2 flex flex-col gap-3">
                <img src="/img2.jpeg" alt="Mango trees in an orchard" loading="lazy" width="400" height="400" className="aspect-square w-full rounded-lg object-cover" />
                <img src="/img5.jpeg" alt="Crop growing in a field" loading="lazy" width="400" height="500" className="aspect-[4/5] w-full rounded-lg object-cover" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-forest-800 text-white" aria-labelledby="history-title">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 id="history-title" className="font-display text-3xl font-semibold sm:text-4xl">Every check is saved</h2>
              <p className="mt-3 text-lg leading-relaxed text-forest-100">
                Look back at old results, and see which problems keep coming back on your farm.
              </p>
            </div>
            <Link to={cta.to}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-white px-5 font-semibold text-forest-900 transition hover:bg-forest-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {cta.label} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo className="origin-left scale-90" />
        <p className="max-w-md">The advice is general. If a lot of your crop is affected, talk to your local agricultural officer before spraying anything.</p>
      </footer>
    </div>
  );
}
