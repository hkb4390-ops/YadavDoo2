import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  AppxAppItem,
  donateMyBatches,
  loginDishaDirect,
  saveDishaCreds,
} from '../lib/dishaApi';

interface DishaLoginGateModalProps {
  logoUrl: string;
  activeApp?: AppxAppItem | null;
  onLoggedIn: () => void;
  onChangeApp?: () => void;
  onSkipBrowse?: () => void;
}

export const DishaLoginGateModal: React.FC<DishaLoginGateModalProps> = ({
  logoUrl,
  activeApp,
  onLoggedIn,
  onChangeApp,
  onSkipBrowse,
}) => {
  const appName = activeApp?.name || 'AppX All';
  const appDomain = activeApp?.apiDomain || 'gyanbinduapi.appx.co.in';

  const [authMode, setAuthMode] = useState<'credentials' | 'token'>('credentials');
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [userIdInput, setUserIdInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [donateOptIn, setDonateOptIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setStatusMsg(null);
    setLoading(true);

    try {
      if (authMode === 'credentials') {
        await loginDishaDirect(phoneInput, passwordInput);
        let donateNote = '';
        if (donateOptIn) {
          const donated = await donateMyBatches().catch(() => null);
          if (donated?.success && donated.donatedCount > 0) {
            donateNote = ` ${donated.donatedCount} enrolled batch${donated.donatedCount === 1 ? '' : 'es'} shared in Donated Batches.`;
          }
        }
        setStatusMsg({
          type: 'ok',
          text: `${appName} account verified!${donateNote} Opening batches...`,
        });
        window.setTimeout(() => {
          onLoggedIn();
        }, 350);
      } else {
        const cleanUid = userIdInput.trim();
        const cleanTok = tokenInput.trim();
        if (!cleanUid || cleanTok.length < 25) {
          setStatusMsg({
            type: 'err',
            text: `Please enter a valid ${appName} User ID and JWT Token.`,
          });
          setLoading(false);
          return;
        }
        const checkRes = await fetch('/api/public/disha-record', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-appx-api': appDomain,
          },
          body: JSON.stringify({ userId: cleanUid, token: cleanTok, appxApi: appDomain }),
        });
        const checkJson = await checkRes.json().catch(() => null);
        if (!checkRes.ok || !checkJson?.success) {
          throw new Error(checkJson?.error || `Invalid ${appName} User ID or JWT Token.`);
        }
        saveDishaCreds({
          userId: cleanUid,
          token: cleanTok,
          name: checkJson?.data?.name || '',
        });
        let donateNote = '';
        if (donateOptIn) {
          const donated = await donateMyBatches().catch(() => null);
          if (donated?.success && donated.donatedCount > 0) {
            donateNote = ` ${donated.donatedCount} enrolled batch${donated.donatedCount === 1 ? '' : 'es'} shared in Donated Batches.`;
          }
        }
        setStatusMsg({
          type: 'ok',
          text: `${appName} token verified!${donateNote} Opening batches...`,
        });
        window.setTimeout(() => {
          onLoggedIn();
        }, 350);
      }
    } catch (err: any) {
      setStatusMsg({
        type: 'err',
        text: err?.message || `Login failed for ${appName}. Please verify your credentials.`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hd-splash !z-[95] !p-4">
      <div className="hd-sheet !max-w-[440px]">
        {onChangeApp && (
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={onChangeApp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Switch App (2,434+)
            </button>
            <span className="truncate max-w-[180px] font-mono text-[10px] text-slate-400">
              {appDomain}
            </span>
          </div>
        )}

        <div className="hd-sheet-head">
          <img src={logoUrl} alt={appName} />
          <h3>{appName}</h3>
          <p>Sign in with your {appName} account to load enrolled batches, videos &amp; PDFs</p>
        </div>

        <div className="hd-seg !mb-4">
          <button
            type="button"
            className={authMode === 'credentials' ? 'on' : ''}
            onClick={() => {
              setAuthMode('credentials');
              setStatusMsg(null);
            }}
          >
            Mobile Login
          </button>
          <button
            type="button"
            className={authMode === 'token' ? 'on' : ''}
            onClick={() => {
              setAuthMode('token');
              setStatusMsg(null);
            }}
          >
            User ID &amp; Token
          </button>
        </div>

        {statusMsg && (
          <div className={statusMsg.type === 'ok' ? 'hd-ok mb-3' : 'hd-err mb-3'}>
            <span>{statusMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="hd-sheet-body">
          {authMode === 'credentials' ? (
            <>
              <label>Mobile Number or Email</label>
              <input
                type="text"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Enter registered mobile or email"
              />
              <label>Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={`Enter your ${appName} password`}
                  className="!pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </>
          ) : (
            <>
              <label>{appName} User ID</label>
              <input
                type="text"
                required
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                placeholder="e.g. 915240"
              />
              <label>JWT Token</label>
              <textarea
                rows={3}
                required
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder={`Paste your ${appName} JWT Token...`}
                className="font-mono"
              />
            </>
          )}

          <label className="mt-3 mb-2 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40">
            <input
              type="checkbox"
              checked={donateOptIn}
              onChange={(e) => setDonateOptIn(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-[#3338c9] accent-[#3338c9]"
            />
            <span className="text-[11px] leading-snug text-slate-600">
              <span className="block font-semibold text-slate-800">
                Also share my enrolled batches in Donated Batches (optional)
              </span>
              <span className="mt-0.5 block text-slate-500">
                Only check this if you consent to sharing access to your enrolled batches with other students. Password is never stored and you can remove them anytime.
              </span>
            </span>
          </label>

          <button type="submit" disabled={loading} className="hd-btn">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Continue to {appName}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          {onSkipBrowse && (
            <button
              type="button"
              onClick={onSkipBrowse}
              className="mt-2.5 w-full rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
            >
              Browse Public Batches First
            </button>
          )}
        </form>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#7b7b88]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#3338c9] shrink-0" />
          <span>Direct API: {appDomain}</span>
        </div>
      </div>
    </div>
  );
};
