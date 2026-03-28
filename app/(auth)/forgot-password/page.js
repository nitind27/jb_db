'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Step 1: Enter email
function StepEmail({ onNext }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      toast.success('OTP sent! Check your email.');
      onNext(email);
    } else {
      toast.error(data.error || 'Failed to send OTP');
    }
  };

  return (
    <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">📧</div>
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-playfair)' }}>Forgot Password?</h1>
        <p className="text-gray-500 text-sm mt-2">Enter your email and we'll send a 6-digit OTP</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full btn-gold py-3.5 rounded-xl font-semibold text-sm disabled:opacity-60">
          {loading ? 'Sending OTP...' : 'Send OTP'}
        </button>
      </form>
      <p className="text-center mt-5 text-sm text-gray-500">
        Remember it? <Link href="/login" className="text-[#C9A84C] font-medium hover:underline">Sign in</Link>
      </p>
    </motion.div>
  );
}

// Step 2: Enter OTP
function StepOTP({ email, onNext, onBack }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputs = useRef([]);

  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [countdown]);

  const handleChange = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputs.current[5]?.focus();
    }
  };

  const handleResend = async () => {
    setResending(true);
    await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    setResending(false);
    setCountdown(60);
    setOtp(['', '', '', '', '', '']);
    toast.success('New OTP sent!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter all 6 digits'); return; }
    setLoading(true);
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp: code }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      toast.success('OTP verified!');
      onNext(data.reset_token);
    } else {
      toast.error(data.error || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    }
  };

  return (
    <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🔐</div>
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-playfair)' }}>Enter OTP</h1>
        <p className="text-gray-500 text-sm mt-2">We sent a 6-digit code to</p>
        <p className="text-[#C9A84C] font-semibold text-sm">{email}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex gap-2 justify-center" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input key={i} ref={el => inputs.current[i] = el}
              type="text" inputMode="numeric" maxLength={1} value={digit}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              className={`w-12 h-14 text-center text-xl font-bold border-2 rounded-xl focus:outline-none transition-all
                ${digit ? 'border-[#C9A84C] bg-amber-50 text-[#C9A84C]' : 'border-gray-200 focus:border-[#C9A84C]'}`} />
          ))}
        </div>

        <button type="submit" disabled={loading || otp.join('').length < 6}
          className="w-full btn-gold py-3.5 rounded-xl font-semibold text-sm disabled:opacity-60">
          {loading ? 'Verifying...' : 'Verify OTP'}
        </button>
      </form>

      <div className="text-center mt-5 space-y-2">
        {countdown > 0 ? (
          <p className="text-sm text-gray-500">Resend OTP in <span className="text-[#C9A84C] font-semibold">{countdown}s</span></p>
        ) : (
          <button onClick={handleResend} disabled={resending}
            className="text-sm text-[#C9A84C] font-medium hover:underline disabled:opacity-60">
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        )}
        <button onClick={onBack} className="block w-full text-sm text-gray-400 hover:text-gray-600">← Change email</button>
      </div>
    </motion.div>
  );
}

// Step 3: New password
function StepNewPassword({ resetToken, onDone }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    if (password.length < 6) { toast.error('Minimum 6 characters'); return; }
    setLoading(true);
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reset_token: resetToken, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) { toast.success('Password reset!'); onDone(); }
    else toast.error(data.error || 'Failed');
  };

  return (
    <motion.div key="step3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🔑</div>
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-playfair)' }}>New Password</h1>
        <p className="text-gray-500 text-sm mt-2">Choose a strong password for your account</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
          <div className="relative">
            <input type={show ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C] pr-12" />
            <button type="button" onClick={() => setShow(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          {/* Strength indicator */}
          <div className="flex gap-1 mt-2">
            {[1,2,3,4].map(i => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all ${
                password.length === 0 ? 'bg-gray-200' :
                password.length < 6 && i <= 1 ? 'bg-red-400' :
                password.length < 8 && i <= 2 ? 'bg-yellow-400' :
                password.length < 10 && i <= 3 ? 'bg-blue-400' :
                'bg-green-400'
              }`} />
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
          <input type={show ? 'text' : 'password'} required value={confirm} onChange={e => setConfirm(e.target.value)}
            placeholder="Repeat password"
            className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 ${
              confirm && confirm !== password ? 'border-red-300 focus:border-red-400 focus:ring-red-200' : 'border-gray-200 focus:border-[#C9A84C] focus:ring-[#C9A84C]'
            }`} />
          {confirm && confirm !== password && <p className="text-red-500 text-xs mt-1">Passwords do not match</p>}
        </div>
        <button type="submit" disabled={loading}
          className="w-full btn-gold py-3.5 rounded-xl font-semibold text-sm disabled:opacity-60">
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </motion.div>
  );
}

// Success
function StepSuccess() {
  return (
    <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">✅</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>All Done!</h2>
      <p className="text-gray-500 text-sm mb-8">Your password has been reset successfully.</p>
      <Link href="/login" className="btn-gold px-8 py-3 rounded-full font-semibold text-sm inline-block">Sign In Now</Link>
    </motion.div>
  );
}

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="text-2xl font-bold block text-center mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>
          <span className="gold-text">Luxe</span><span className="text-[#1A1A1A]">Jewels</span>
        </Link>

        {/* Step indicator */}
        {step < 4 && (
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  s < step ? 'bg-[#C9A84C] text-white' :
                  s === step ? 'bg-[#C9A84C] text-white ring-4 ring-amber-100' :
                  'bg-gray-200 text-gray-400'
                }`}>
                  {s < step ? '✓' : s}
                </div>
                {s < 3 && <div className={`w-8 h-0.5 ${s < step ? 'bg-[#C9A84C]' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <AnimatePresence mode="wait">
            {step === 1 && <StepEmail onNext={(e) => { setEmail(e); setStep(2); }} />}
            {step === 2 && <StepOTP email={email} onNext={(t) => { setResetToken(t); setStep(3); }} onBack={() => setStep(1)} />}
            {step === 3 && <StepNewPassword resetToken={resetToken} onDone={() => setStep(4)} />}
            {step === 4 && <StepSuccess />}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
