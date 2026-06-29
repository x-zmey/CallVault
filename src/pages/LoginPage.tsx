import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PhoneCall, Mail, Lock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';

export function LoginPage() {
  const [email, setEmail] = useState('admin@callvault.io');
  const [password, setPassword] = useState('password');
  const [isLoading, setIsLoading] = useState(false);
  const [isMagicLink, setIsMagicLink] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isMagicLink) {
      await new Promise((r) => setTimeout(r, 800));
      toast.success('Magic link sent! Check your inbox.');
      setIsLoading(false);
      return;
    }

    const success = await login(email, password);
    setIsLoading(false);

    if (success) {
      toast.success('Welcome back!');
      navigate('/portal');
    } else {
      toast.error('Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative flex flex-col justify-center px-16">
          <Link to="/" className="flex items-center gap-3 mb-12 no-underline">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <PhoneCall className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">CallVault</span>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-4">
            Secure Call Analytics for Australian Organisations
          </h2>
          <p className="text-primary-200 text-lg leading-relaxed">
            Ingest, analyse, and review voice-call recordings with AI-powered insights.
            All data hosted exclusively in Australian data centres.
          </p>

          <div className="mt-12 space-y-4">
            {[
              'Automated call ingestion from any voice API',
              'AI sentiment analysis & summarisation',
              'Multi-tenant with role-based access control',
              'Signed URL audio playback — never public',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-400" />
                <span className="text-sm text-primary-100">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-slate-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center">
              <PhoneCall className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">CallVault</span>
          </div>

          <div className="card p-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">
              {isMagicLink ? 'Sign in with Magic Link' : 'Sign in to your account'}
            </h1>
            <p className="text-sm text-slate-500 mb-8">
              {isMagicLink ? 'We\'ll email you a secure link to sign in.' : 'Enter your credentials to access the portal.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-10"
                    placeholder="you@company.com.au"
                    required
                  />
                </div>
              </div>

              {!isMagicLink && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field pl-10"
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full justify-center py-2.5"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isMagicLink ? (
                  'Send Magic Link'
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsMagicLink(!isMagicLink)}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                {isMagicLink ? 'Sign in with password instead' : 'Sign in with magic link instead'}
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-400 text-center mb-3">Demo Accounts</p>
              <div className="space-y-2 text-xs">
                {[
                  { label: 'Super Admin', email: 'admin@callvault.io' },
                  { label: 'Org Admin', email: 'james.chen@healthfirst.com.au' },
                  { label: 'Site Manager', email: 'emma.williams@healthfirst.com.au' },
                  { label: 'Viewer', email: 'demo@callvault.io' },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => { setEmail(acc.email); setPassword('password'); setIsMagicLink(false); }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors text-left"
                  >
                    <span className="font-medium text-slate-600">{acc.label}</span>
                    <span className="text-slate-400">{acc.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
