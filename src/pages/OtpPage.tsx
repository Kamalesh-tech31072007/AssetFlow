import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Alert } from '../components/common/Alert';
import { Button } from '../components/common/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, CheckCircle2, RotateCcw } from 'lucide-react';

export const OtpPage: React.FC = () => {
  const { verifyOtpApi } = useApp();
  const navigate = useNavigate();

  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(''));
  const [timer, setTimer] = useState(59);
  const [isResendDisabled, setIsResendDisabled] = useState(true);
  const [verifyState, setVerifyState] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  
  const inputRefs = useRef<HTMLInputElement[]>([]);
  const pendingEmail = localStorage.getItem('af_otp_pending_email') || 'your registered email';

  // Timer effect
  useEffect(() => {
    let interval: ReturnType<typeof setTimeout>;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setIsResendDisabled(false);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleDigitChange = (value: string, idx: number) => {
    if (isNaN(Number(value))) return; // Allow numbers only
    
    const newDigits = [...otpDigits];
    // Keep last character only
    newDigits[idx] = value.substring(value.length - 1);
    setOtpDigits(newDigits);

    // Auto focus next input
    if (value && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[idx] && idx > 0) {
        // Focus previous and clear
        const newDigits = [...otpDigits];
        newDigits[idx - 1] = '';
        setOtpDigits(newDigits);
        inputRefs.current[idx - 1]?.focus();
      } else {
        const newDigits = [...otpDigits];
        newDigits[idx] = '';
        setOtpDigits(newDigits);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (pasteData.length === 6 && !isNaN(Number(pasteData))) {
      const newDigits = pasteData.split('');
      setOtpDigits(newDigits);
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setErrorMsg('Please enter a 6-digit code.');
      return;
    }

    try {
      await verifyOtpApi(pendingEmail, otp);
      setVerifyState('success');
      
      // Delay before redirecting to allow success animation to play
      setTimeout(() => {
        navigate('/login');
      }, 1800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to verify OTP. Please try again.');
      setVerifyState('error');
    }
  };

  const handleResend = () => {
    setOtpDigits(Array(6).fill(''));
    setTimer(59);
    setIsResendDisabled(true);
    setErrorMsg('');
    setVerifyState('idle');
    inputRefs.current[0]?.focus();
    alert('A new 6-digit verification code has been dispatched.');
  };

  return (
    <div className="aurora-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div className="aurora-effect" />
      <div className="grid-pattern" />

      {/* Otp verification block */}
      <div className="glass" style={{ width: '100%', maxWidth: '440px', padding: '40px', zIndex: 10, textAlign: 'center' }}>
        <AnimatePresence mode="wait">
          {verifyState !== 'success' ? (
            <motion.div
              key="otp-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Header */}
              <div style={{ marginBottom: '28px' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'grid',
                    placeContent: 'center',
                    margin: '0 auto 16px',
                    border: '1px solid rgba(124,58,237,0.2)',
                  }}
                >
                  <ShieldCheck size={24} />
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Enter Verification Code</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', padding: '0 10px' }}>
                  We sent a 6-digit OTP code to <strong style={{ color: 'var(--text-primary)' }}>{pendingEmail}</strong>.
                </p>
              </div>

              {errorMsg && (
                <Alert variant="danger" style={{ marginBottom: '20px', textAlign: 'left' }}>
                  {errorMsg}
                </Alert>
              )}

              <form onSubmit={handleVerify}>
                {/* 6 Digit Box */}
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '24px' }}>
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => { if (el) inputRefs.current[idx] = el; }}
                      type="text"
                      maxLength={2}
                      pattern="[0-9]*"
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleDigitChange(e.target.value, idx)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                      onPaste={idx === 0 ? handlePaste : undefined}
                      className="form-input"
                      style={{
                        width: '48px',
                        height: '52px',
                        fontSize: '1.4rem',
                        fontWeight: 700,
                        textAlign: 'center',
                        padding: 0,
                      }}
                    />
                  ))}
                </div>

                <Button type="submit" style={{ width: '100%', height: '44px', marginBottom: '20px' }}>
                  Verify & Access Dashboard
                </Button>
              </form>

              {/* Resend actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                {isResendDisabled ? (
                  <span style={{ color: 'var(--text-muted)' }}>
                    Resend code in <strong style={{ color: 'var(--text-secondary)' }}>{timer}s</strong>
                  </span>
                ) : (
                  <button
                    onClick={handleResend}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--primary)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <RotateCcw size={14} /> Resend Verification Code
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            /* Success Animation Placeholder */
            <motion.div
              key="otp-success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', damping: 15 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0' }}
            >
              <motion.div
                initial={{ rotate: -90, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  background: 'rgba(34, 197, 94, 0.15)',
                  border: '2px solid var(--success)',
                  display: 'grid',
                  placeContent: 'center',
                  color: 'var(--success)',
                  marginBottom: '20px',
                  boxShadow: '0 0 20px rgba(34, 197, 94, 0.4)',
                }}
              >
                <CheckCircle2 size={40} />
              </motion.div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>Identity Verified</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Establishing secure workspace connection...
              </p>

              {/* Progress bar line */}
              <div style={{ width: '120px', height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden', marginTop: '24px' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.5, ease: 'easeInOut' }}
                  style={{ height: '100%', background: 'var(--success)' }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
export default OtpPage;
