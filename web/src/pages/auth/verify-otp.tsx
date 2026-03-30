import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import AuthLayout from '@/components/AuthLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { validateOtp } from '@/utils/validation';

interface OtpForm {
  otp: string;
}

const VerifyOtpPage: React.FC = () => {
  const { verifyOtp, resendOtp, isLoading } = useAuth();
  const router = useRouter();
  const { userId } = router.query;
  const [countdown, setCountdown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
    watch,
  } = useForm<OtpForm>();

  const otpValue = watch('otp');

  useEffect(() => {
    if (!userId) {
      router.replace('/auth/login');
      return;
    }
    
    // Start countdown
    setCountdown(60);
  }, [userId, router]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const onSubmit = async (data: OtpForm) => {
    if (!userId || typeof userId !== 'string') {
      router.replace('/auth/login');
      return;
    }

    clearErrors();
    
    const validation = validateOtp(data.otp);
    
    if (!validation.isValid) {
      if (validation.errors.general) {
        setError('root', { message: validation.errors.general });
      }
      return;
    }

    try {
      await verifyOtp({ userId, otpCode: data.otp });
    } catch (error) {
      // Error is handled by the auth hook
    }
  };

  const handleResendOtp = async () => {
    if (!userId || typeof userId !== 'string' || countdown > 0) {
      return;
    }

    setIsResending(true);
    try {
      await resendOtp({ userId });
      setCountdown(60);
    } catch (error) {
      // Error is handled by the auth hook
    } finally {
      setIsResending(false);
    }
  };

  if (!userId) {
    return null;
  }

  return (
    <AuthLayout
      title="Verify your account"
      subtitle="Enter the 6-digit code sent to your email or phone"
    >
      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {/* OTP Input */}
        <div className="form-group">
          <label htmlFor="otp" className="form-label">
            Verification Code
          </label>
          <input
            {...register('otp')}
            type="text"
            id="otp"
            maxLength={6}
            className={`input text-center text-2xl tracking-widest ${errors.otp || errors.root ? 'input-error' : ''}`}
            placeholder="000000"
            autoComplete="one-time-code"
            onChange={(e) => {
              // Only allow numbers
              const value = e.target.value.replace(/\D/g, '');
              e.target.value = value;
            }}
          />
          {(errors.otp || errors.root) && (
            <p className="form-error">
              {errors.otp?.message || errors.root?.message}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500 text-center">
            Enter the 6-digit code we sent to you
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !otpValue || otpValue.length !== 6}
          className="w-full btn-primary"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Verifying...
            </>
          ) : (
            'Verify Code'
          )}
        </button>

        {/* Resend OTP */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Didn't receive the code?{' '}
            {countdown > 0 ? (
              <span className="text-gray-400">
                Resend in {countdown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={isResending}
                className="font-medium text-primary-600 hover:text-primary-500 transition-colors disabled:opacity-50"
              >
                {isResending ? (
                  <>
                    <LoadingSpinner size="sm" className="inline mr-1" />
                    Sending...
                  </>
                ) : (
                  'Resend code'
                )}
              </button>
            )}
          </p>
        </div>

        {/* Back to Login */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => router.push('/auth/login')}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            ← Back to login
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default VerifyOtpPage;