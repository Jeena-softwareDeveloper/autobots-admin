'use client';

import { useMutation } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import { useToastStore } from '../../store/toastStore';
import { stripToTenDigits } from '../../utils/formatters';
import {
  requestOtpSchema,
  verifyOtpSchema
} from '../../validations/auth.validation';

const RESEND_SECONDS = 30;

export default function AdminLoginPage(): React.JSX.Element {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const unauthorizedNotice = useAuthStore((s) => s.unauthorizedNotice);
  const setSuperAdminSession = useAuthStore((s) => s.setSuperAdminSession);
  const clearNotice = useAuthStore((s) => s.clearNotice);
  const showToast = useToastStore((s) => s.showToast);

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace('/');
    }
  }, [status, router]);

  useEffect(() => {
    if (countdown <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const requestOtpMutation = useMutation({
    mutationFn: (phone: string) => authService.requestOtp(phone),
    onSuccess: (_data, phone) => {
      setNormalizedPhone(phone);
      setStep('otp');
      setCountdown(RESEND_SECONDS);
      setFieldError(null);
      showToast({ type: 'success', message: 'Verification OTP sent' });
    },
    onError: (error: Error) => {
      setFieldError(error.message);
    }
  });

  const verifyOtpMutation = useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) =>
      authService.verifyOtp(phone, code),
    onSuccess: (res) => {
      const allowed = setSuperAdminSession(
        {
          accessToken: res.accessToken,
          refreshToken: res.refreshToken
        },
        res.profile
      );

      if (!allowed) {
        setStep('phone');
        setOtp('');
        return;
      }

      showToast({ type: 'success', message: 'Welcome to Super Admin Control Room' });
      router.replace('/');
    },
    onError: (error: Error) => {
      setFieldError(error.message);
    }
  });

  const handleRequestOtp = (e: React.FormEvent): void => {
    e.preventDefault();
    clearNotice();
    const parsed = requestOtpSchema.safeParse({ phone: phoneDigits });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Invalid mobile number');
      return;
    }
    setFieldError(null);
    requestOtpMutation.mutate(parsed.data.phone);
  };

  const handleVerifyOtp = (e: React.FormEvent): void => {
    e.preventDefault();
    const parsed = verifyOtpSchema.safeParse({ phone: normalizedPhone, otp });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Invalid 6-digit OTP');
      return;
    }
    setFieldError(null);
    verifyOtpMutation.mutate({
      phone: parsed.data.phone,
      code: parsed.data.otp
    });
  };

  return (
    <div className="flex h-screen items-center justify-center overflow-y-auto bg-canvas px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary font-heading text-xl font-bold text-white">
            J
          </div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            Jeenora AI — Admin
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Platform Control Room & Quota Governance
          </p>
        </div>

        {unauthorizedNotice ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
            <p>{unauthorizedNotice}</p>
          </div>
        ) : null}

        <Card>
          {step === 'phone' ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <Input
                label="Super Admin Mobile Number"
                type="tel"
                maxLength={10}
                value={phoneDigits}
                onChange={(e) => setPhoneDigits(stripToTenDigits(e.target.value))}
                placeholder="9876543210"
                prefixNode={
                  <span className="border-r border-border pr-2.5 text-sm font-semibold text-ink">
                    +91
                  </span>
                }
                error={fieldError ?? undefined}
              />

              <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={requestOtpMutation.isPending}
              >
                Send Verification OTP
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="rounded-xl bg-canvas px-3.5 py-2.5 text-xs text-secondary">
                Enter the 6-digit OTP sent to{' '}
                <span className="font-semibold text-ink">{normalizedPhone}</span>
              </div>

              <Input
                label="6-Digit OTP"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                error={fieldError ?? undefined}
                autoFocus
              />

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setOtp('');
                    setFieldError(null);
                  }}
                  className="font-medium text-secondary hover:text-ink"
                >
                  Change number
                </button>
                <button
                  type="button"
                  disabled={countdown > 0 || requestOtpMutation.isPending}
                  onClick={() => requestOtpMutation.mutate(normalizedPhone)}
                  className="font-semibold text-primary disabled:text-muted"
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                </button>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={verifyOtpMutation.isPending}
              >
                Verify & Enter Control Room
              </Button>
            </form>
          )}

          <div className="mt-4 flex items-center gap-2 border-t border-border pt-3.5 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
            <span>Restricted to accounts with SUPER_ADMIN platform privileges.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
