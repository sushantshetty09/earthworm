import { Sprout } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { ButtonLink } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <Logo className="mb-10 justify-center" />
        <Sprout className="mx-auto h-14 w-14 text-forest-600" aria-hidden="true" />
        <p className="mt-4 font-display text-6xl font-extrabold text-forest-700">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold">This page has not grown yet</h1>
        <p className="mt-2 text-stone-600">The page you are looking for does not exist.</p>
        <ButtonLink to="/" className="mt-8">Go to home</ButtonLink>
      </div>
    </main>
  );
}
