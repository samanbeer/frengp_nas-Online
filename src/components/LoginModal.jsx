import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Server, Lock, User, ArrowRight, Loader2, Shield, Info, Mail, Snowflake, AlertTriangle } from 'lucide-react';
import { COMMIT_ID } from '../utils/formatters';
import { ChristmasLights, SantaHatAccent } from './FestiveEffects';

export default function LoginModal({ festiveEnabled = true, onToggleFestive }) {
  const { login, serverConfig } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isPaused = Boolean(serverConfig?.loginPaused);
  const pauseMessage =
    serverConfig?.loginPauseMessage ||
    'Školní NAS dočasně zablokovala IP adresu našeho serveru. Už to řešíme se správcem sítě — chvíli prosím počkejte.';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isPaused) return;
    if (!password) {
      setError('Zadejte heslo.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await login(password, username.trim());
    } catch (err) {
      setError(err.message || 'Přihlášení se nezdařilo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-zinc-950 relative">
      {/* Subtle top Christmas lights */}
      <ChristmasLights enabled={festiveEnabled} className="fixed top-0 left-0 right-0 z-30" />

      {/* Discreet festive effects toggle */}
      {onToggleFestive && (
        <button
          type="button"
          onClick={onToggleFestive}
          aria-pressed={festiveEnabled}
          title={festiveEnabled ? 'Vypnout vánoční efekty' : 'Zapnout vánoční efekty'}
          className={`fixed top-5 right-4 z-30 p-1.5 rounded-lg border transition-colors cursor-pointer ${
            festiveEnabled
              ? 'text-sky-300 bg-sky-950/30 border-sky-800/60 hover:bg-sky-950/50'
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 border-zinc-800'
          }`}
        >
          <Snowflake className="w-3.5 h-3.5" />
        </button>
      )}

      <div className="w-full max-w-sm relative z-20">
        {/* Prominent pause / IP block banner */}
        {isPaused && (
          <div
            role="status"
            className="mb-3.5 rounded-xl p-4 bg-amber-950/75 border border-amber-500/60 text-amber-100 shadow-xl backdrop-blur-sm"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 flex-shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-amber-200 tracking-tight">
                  Přihlašování je dočasně pozastaveno
                </div>
                <p className="text-[11px] leading-relaxed text-amber-100/90 mt-1">
                  {pauseMessage}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="enterprise-card rounded-xl p-6 shadow-xl border border-zinc-800 bg-zinc-900/80 backdrop-blur-sm">
          {/* Header */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-4">
              <div className="relative w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
                <Server className="w-4 h-4" />
                <SantaHatAccent
                  enabled={festiveEnabled}
                  className="w-5 h-5 absolute -top-2 -right-2 rotate-12 drop-shadow-sm"
                />
              </div>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-800/80 border border-zinc-700/60 text-[11px] text-zinc-400 font-mono">
                <Shield className="w-3 h-3 text-emerald-400" />
                <span>FTPS TLS</span>
              </div>
            </div>

            <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">
              NAS Vyuka
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Připojení k školní NASce
            </p>
          </div>

          {/* School credentials info message */}
          <div className="mb-4 p-2.5 rounded-lg bg-blue-950/30 border border-blue-800/40 text-blue-200 text-xs flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="leading-snug text-[11px] text-blue-300">
              Přihlašovací jméno a heslo jsou stejné jako při přihlašování ve škole
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 text-xs flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1 flex-shrink-0" />
              <div className="flex-1 leading-snug">{error}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Username input */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Uživatelské jméno
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-500">
                  <User className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Uživatelské jméno"
                  autoComplete="username"
                  autoFocus={!isPaused}
                  disabled={loading || isPaused}
                  className="w-full pl-8 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Heslo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-500">
                  <Lock className="w-3.5 h-3.5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Heslo"
                  autoComplete="current-password"
                  disabled={loading || isPaused}
                  className="w-full pl-8 pr-8 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                />
                <button
                  type="button"
                  disabled={isPaused}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-500 hover:text-zinc-300 disabled:opacity-40 disabled:pointer-events-none transition-colors text-[11px]"
                >
                  {showPassword ? 'Skrýt' : 'Zobrazit'}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || isPaused}
              className="w-full mt-2 py-2 px-3 bg-zinc-100 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 font-medium text-xs rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              {isPaused ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Přihlašování dočasně pozastaveno</span>
                </>
              ) : loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Ověřuji spojení...</span>
                </>
              ) : (
                <>
                  <span>Přihlásit se</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div className="mt-5 pt-4 border-t border-zinc-800 text-center">
            <p className="text-[11px] text-zinc-500 font-mono">
              Šifrovaný přenos přes FTPS (Port 21)
            </p>
          </div>
        </div>
      </div>

      {/* Bottom left email */}
      <div className="fixed bottom-3 left-4 z-20 text-[11px] font-mono text-zinc-500">
        <a
          href="mailto:tomas.pachomov@frengp.cz"
          className="inline-flex items-center gap-1.5 hover:text-zinc-300 transition-colors"
        >
          <Mail className="w-3.5 h-3.5 text-zinc-600" />
          <span>tomas.pachomov@frengp.cz</span>
        </a>
      </div>

      {/* Bottom right commit hash */}
      {COMMIT_ID && (
        <div className="fixed bottom-3 right-4 z-20 text-[11px] font-mono text-zinc-600 select-none">
          {COMMIT_ID}
        </div>
      )}
    </div>
  );
}
