import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import AuthLayout from '@/components/AuthLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { validateLoginSignup, formatEmail, formatPhoneNumber } from '@/utils/validation';

interface SignupForm {
  email: string;
  phone: string;
  contactMethod: 'email' | 'phone';
}

const SignupPage: React.FC = () => {
  const { signup, isLoading } = useAuth();
  const router = useRouter();
  const [contactMethod, setContactMethod] = useState<'email' | 'phone'>('email');
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<SignupForm>();

  const onSubmit = async (data: SignupForm) => {
    clearErrors();
    
    const email = contactMethod === 'email' ? formatEmail(data.email) : undefined;
    const phone = contactMethod === 'phone' ? formatPhoneNumber(data.phone) : undefined;
    
    const validation = validateLoginSignup(email, phone);
    
    if (!validation.isValid) {
      if (validation.errors.email) {
        setError('email', { message: validation.errors.email });
      }
      if (validation.errors.phone) {
        setError('phone', { message: validation.errors.phone });
      }
      if (validation.errors.general) {
        setError('root', { message: validation.errors.general });
      }
      return;
    }

    try {
      const result = await signup({ email, phone });
      router.push(`/auth/verify-otp?userId=${result.userId}`);
    } catch (error) {
      // Error is handled by the auth hook
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Get started with your free account"
    >
      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {/* Contact Method Toggle */}
        <div className="form-group">
          <label className="form-label">How would you like to sign up?</label>
          <div className="mt-2 flex space-x-4">
            <button
              type="button"
              onClick={() => setContactMethod('email')}
              className={`flex-1 py-2 px-4 border rounded-md text-sm font-medium transition-colors ${
                contactMethod === 'email'
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Email
            </button>
            <button
              type="button"
              onClick={() => setContactMethod('phone')}
              className={`flex-1 py-2 px-4 border rounded-md text-sm font-medium transition-colors ${
                contactMethod === 'phone'
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Phone
            </button>
          </div>
        </div>

        {/* Email Input */}
        {contactMethod === 'email' && (
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email address
            </label>
            <input
              {...register('email')}
              type="email"
              id="email"
              className={`input ${errors.email ? 'input-error' : ''}`}
              placeholder="Enter your email"
              autoComplete="email"
            />
            {errors.email && (
              <p className="form-error">{errors.email.message}</p>
            )}
          </div>
        )}

        {/* Phone Input */}
        {contactMethod === 'phone' && (
          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone number
            </label>
            <input
              {...register('phone')}
              type="tel"
              id="phone"
              className={`input ${errors.phone ? 'input-error' : ''}`}
              placeholder="+1234567890"
              autoComplete="tel"
            />
            {errors.phone && (
              <p className="form-error">{errors.phone.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Include country code (e.g., +1 for US)
            </p>
          </div>
        )}

        {/* General Error */}
        {errors.root && (
          <div className="form-error text-center">
            {errors.root.message}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Creating Account...
            </>
          ) : (
            'Create Account'
          )}
        </button>

        {/* Sign In Link */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              href="/auth/login"
              className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
};

export default SignupPage;