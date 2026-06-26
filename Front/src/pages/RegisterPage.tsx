import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MaterialIcon } from '../components/MaterialIcon';
import { register } from '../services/api';

export function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  // const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register(fullName.trim(),password);
      navigate('/login', {
        state: { message: 'Account created. Please sign in.' },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-background text-on-background min-h-screen flex items-center justify-center p-md">
      <main className="w-full max-w-[1200px] grid grid-cols-1 lg:grid-cols-2 gap-xl items-center">

        <div className="flex justify-center w-full">
          <div className="w-full max-w-[440px] glass-panel p-xl rounded-xl shadow-md border border-outline-variant">
            <div className="text-center lg:text-left mb-lg">
              <div className="lg:hidden font-display text-display text-primary mb-sm">TaskFlow</div>
              <h2 className="font-headline-lg text-headline-lg text-on-surface">Create your account</h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-xs">
                Start managing your workflow with precision.
              </p>
            </div>

            {error && (
              <div className="mb-md p-sm bg-error-container text-on-error-container rounded-lg flex items-center gap-sm">
                <MaterialIcon name="error" className="text-[18px]" />
                <span className="font-label-md text-label-md">{error}</span>
              </div>
            )}

            <form className="space-y-md" onSubmit={handleSubmit}>
              <div className="space-y-xs">
                <label
                  className="font-label-md text-label-md text-on-surface-variant ml-1"
                  htmlFor="full_name"
                >
                  Full Name
                </label>
                <div className="relative">
                  <MaterialIcon
                    name="person"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]"
                  />
                  <input
                    className="w-full pl-10 pr-md py-sm bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                    id="full_name"
                    name="full_name"
                    placeholder="Alex Rivera"
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>

              {/* <div className="space-y-xs">
                <label
                  className="font-label-md text-label-md text-on-surface-variant ml-1"
                  htmlFor="email"
                >
                  Email
                </label>
                <div className="relative">
                  <MaterialIcon
                    name="mail"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]"
                  />
                  <input
                    className="w-full pl-10 pr-md py-sm bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                    id="email"
                    name="email"
                    placeholder="alex@taskflow.io"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div> */}

              <div className="space-y-xs">
                <label
                  className="font-label-md text-label-md text-on-surface-variant ml-1"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative">
                  <MaterialIcon
                    name="lock"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]"
                  />
                  <input
                    className="w-full pl-10 pr-10 py-sm bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                    id="password"
                    name="password"
                    placeholder="••••••••"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors"
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    <MaterialIcon
                      name={showPassword ? 'visibility_off' : 'visibility'}
                      className="text-[20px]"
                    />
                  </button>
                </div>
              </div>

              <div className="pt-sm">
                <button
                  className="w-full bg-primary text-on-primary py-md px-lg rounded-lg font-headline-md text-headline-md hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-sm shadow-sm disabled:opacity-70"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <MaterialIcon name="arrow_forward" className="text-[20px]" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-lg pt-lg border-t border-outline-variant text-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                Already have an account?{' '}
                <Link
                  className="text-primary font-semibold hover:underline decoration-2 underline-offset-4 transition-all"
                  to="/login"
                >
                  Login
                </Link>
              </p>
            </div>

            <div className="mt-xl flex items-center justify-center gap-md opacity-40">
              <div className="h-[1px] flex-1 bg-outline-variant" />
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-outline">
                TaskFlow v2.4
              </span>
              <div className="h-[1px] flex-1 bg-outline-variant" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
