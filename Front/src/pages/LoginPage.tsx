import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MaterialIcon } from '../components/MaterialIcon';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const { saveToken } = useAuth();
  const blurRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;

      blurRefs.current.forEach((blur, index) => {
        if (!blur) return;
        const speed = (index + 1) * 20;
        blur.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await login(identity.trim(), password);
      saveToken(result.token);
      setSuccess(true);

      window.setTimeout(() => {
        navigate('/dashboard');
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
      setLoading(false);
    }
  }

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col items-center justify-center p-md relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div
          ref={(el) => {
            blurRefs.current[0] = el;
          }}
          className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-primary-fixed-dim blur-[120px]"
        />
        <div
          ref={(el) => {
            blurRefs.current[1] = el;
          }}
          className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-secondary-fixed-dim blur-[100px]"
        />
      </div>

      <main className="w-full max-w-[440px] z-10">
        <div className="flex flex-col items-center mb-lg">
          <div className="w-12 h-12 bg-primary flex items-center justify-center rounded-xl mb-sm shadow-md">
            <MaterialIcon name="task_alt" className="text-on-primary text-[28px]" />
          </div>
          <h1 className="font-display text-display text-primary">TaskFlow</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-xs">
            Precision task management for high-velocity teams.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-xl form-shadow transition-all duration-300">
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-lg text-center md:text-left">
            Welcome back
          </h2>

          {error && (
            <div className="mb-md p-sm bg-error-container text-on-error-container rounded-lg flex items-center gap-sm">
              <MaterialIcon name="error" className="text-[18px]" />
              <span className="font-label-md text-label-md">{error}</span>
            </div>
          )}

          <form className="space-y-md" onSubmit={handleSubmit}>
            <div className="space-y-xs">
              <label
                className="font-label-md text-label-md text-on-surface-variant block ml-xs"
                htmlFor="identity"
              >
                Email or Username
              </label>
              <div className="relative group">
                <MaterialIcon
                  name="mail"
                  className="absolute left-md top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors"
                />
                <input
                  className="w-full h-12 pl-[48px] pr-md bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md focus-ring transition-all"
                  id="identity"
                  name="identity"
                  placeholder="Enter Username"
                  required
                  type="text"
                  value={identity}
                  onChange={(e) => setIdentity(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-xs">
              <div className="flex items-center justify-between ml-xs">
                <label
                  className="font-label-md text-label-md text-on-surface-variant"
                  htmlFor="password"
                >
                  Password
                </label>
                <a className="font-label-md text-label-md text-primary hover:underline" href="#">
                  Forgot?
                </a>
              </div>
              <div className="relative group">
                <MaterialIcon
                  name="lock"
                  className="absolute left-md top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors"
                />
                <input
                  className="w-full h-12 pl-[48px] pr-md bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md focus-ring transition-all"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-sm py-xs">
              <input
                className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary"
                id="remember"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <label className="font-body-md text-body-md text-on-surface-variant" htmlFor="remember">
                Keep me signed in
              </label>
            </div>

            <button
              className={`w-full h-12 font-headline-md text-headline-md rounded-lg active:scale-[0.98] transition-all flex items-center justify-center gap-sm shadow-sm ${
                success
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : 'bg-primary text-on-primary hover:bg-on-primary-fixed-variant'
              }`}
              disabled={loading || success}
              type="submit"
            >
              <span>{loading ? 'Signing in...' : success ? 'Success!' : 'Sign In'}</span>
              {loading && !success && (
                <MaterialIcon name="progress_activity" className="animate-spin" />
              )}
            </button>
          </form>

          <div className="mt-lg relative">
            <div aria-hidden="true" className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-outline-variant" />
            </div>
            {/* <div className="relative flex justify-center text-label-md">
              <span className="bg-surface-container-lowest px-md text-on-surface-variant">
                Or continue with
              </span>
            </div> */}
          </div>

          {/* <div className="mt-md flex gap-md">
            <button
              type="button"
              className="flex-1 h-11 flex items-center justify-center border border-outline-variant rounded-lg hover:bg-surface-container transition-colors group"
            >
              <img
                className="w-5 h-5 opacity-70 group-hover:opacity-100 transition-opacity"
                alt="Google"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDpxXn-KwSN5M-_e5iw7LMiCJmUDoWhmELHt6i8PJEOI9GNpQnYGgkEbix3gYnlPRefDVCr_w_x8E-baltDVQG0cqZ8xp5yXMo7Hglfd_K9cAKGN89YwapnKRcOlGahHZrAWbxu80cxQdvQRGGllZofDTsiAKDDUyzkzF1Rz7dsiNNIVwgu7g1PO_E_9F8cbLS5GtrDkUqM25U4Z0sugITC2MSh7i5OfGFdOJdaK1D_Z8RQ37MRhpEX_aMYAVelNK3wFe9iC0qekrH"
              />
            </button>
            <button
              type="button"
              className="flex-1 h-11 flex items-center justify-center border border-outline-variant rounded-lg hover:bg-surface-container transition-colors group"
            >
              <img
                className="w-5 h-5 opacity-70 group-hover:opacity-100 transition-opacity"
                alt="Microsoft"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCjQo2kJ8biR_GKIupttcEdJyIMmhvLciunkQ5ifnVENqW9UQnGIuCeG1r6vMQR5SfBO9YmN_O3-bhpkBQ8MfkZ02zaLKTJ7L62MXV6FE3TNw2TQuJr8HlwIfjihd81u538GuPvE4MPrNgtn2QaP92y_yTG8y9Qv86AA5a2LS5UDxdhYKr6h4GsvZg5nQ-I6JrcZADXG7l7u6NVMhkNe05R-jfh-vMUTh39_Hm-MNX2reMwjgtZj4_x7powNKHOmJq7pKOUuM3cG_nx"
              />
            </button>
          </div> */}
        </div>

        <p className="mt-lg text-center font-body-md text-body-md text-on-surface-variant">
          Don&apos;t have an account?{' '}
          <Link className="text-primary font-semibold hover:underline" to="/register">
            Register
          </Link>
        </p>

        <p className="mt-xl text-center font-label-sm text-label-sm text-outline uppercase tracking-wider">
          Protected by TaskFlow Security © 2024
        </p>
      </main>
    </div>
  );
}
