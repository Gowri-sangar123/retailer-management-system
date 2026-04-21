import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { SignupFormData } from '@/types';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  businessName: z.string().min(2, 'Business name must be at least 2 characters'),
  termsAccepted: z.boolean().refine(val => val === true, 'You must accept the terms'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type SignupFormInputs = z.infer<typeof signupSchema>;

export default function Signup() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const { signup, loading, error } = useAuth();
  const [, setLocation] = useLocation();
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    trigger,
  } = useForm<SignupFormInputs>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
  });

  const formData = watch();

  const handleStepOne = async () => {
    const isValid = await trigger(['name', 'email', 'password', 'confirmPassword']);
    if (isValid) {
      setStep(2);
    }
  };

  const handleVerifyOtp = () => {
    if (otp === '123456') {
      setStep(3);
      setOtpError('');
    } else {
      setOtpError('Invalid OTP. Try 123456');
    }
  };

  const handleStepThree = async () => {
    const isValid = await trigger(['businessName', 'termsAccepted']);
    if (isValid) {
      setStep(4);
    }
  };

  const onSubmit = async (data: SignupFormInputs) => {
    const result = await signup(data.name, data.email, data.password, data.businessName);
    if (result.success) {
      setLocation('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">RetailHub</h1>
          <p className="text-muted-foreground">Create your account</p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-between mb-8">
          {[1, 2, 3, 4].map(s => (
            <div
              key={s}
              className={`flex-1 h-2 mx-1 rounded-full transition-colors ${
                s <= step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-2">
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <form className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Full Name</label>
              <Input
                {...register('name')}
                placeholder="John Doe"
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Email</label>
              <Input
                {...register('email')}
                type="email"
                placeholder="john@example.com"
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Password</label>
              <Input
                {...register('password')}
                type="password"
                placeholder="••••••••"
                className={errors.password ? 'border-destructive' : ''}
              />
              {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Confirm Password</label>
              <Input
                {...register('confirmPassword')}
                type="password"
                placeholder="••••••••"
                className={errors.confirmPassword ? 'border-destructive' : ''}
              />
              {errors.confirmPassword && <p className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</p>}
            </div>

            <Button onClick={handleStepOne} className="w-full">
              Continue
            </Button>
          </form>
        )}

        {/* Step 2: OTP Verification */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                We've sent a verification code to {formData.email}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Enter OTP</label>
              <Input
                value={otp}
                onChange={e => setOtp(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className={otpError ? 'border-destructive' : ''}
              />
              {otpError && <p className="text-xs text-destructive mt-1">{otpError}</p>}
              <p className="text-xs text-muted-foreground mt-2">Demo: Use 123456</p>
            </div>

            <Button onClick={handleVerifyOtp} className="w-full">
              Verify OTP
            </Button>

            <Button
              variant="outline"
              onClick={() => setStep(1)}
              className="w-full"
            >
              Back
            </Button>
          </div>
        )}

        {/* Step 3: Business Details */}
        {step === 3 && (
          <form className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Business Name</label>
              <Input
                {...register('businessName')}
                placeholder="My Retail Store"
                className={errors.businessName ? 'border-destructive' : ''}
              />
              {errors.businessName && <p className="text-xs text-destructive mt-1">{errors.businessName.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Business Logo (Optional)</label>
              <Input
                type="file"
                accept="image/*"
                className="border border-input rounded-md p-2"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                {...register('termsAccepted')}
                type="checkbox"
                id="terms"
                className="rounded border-input"
              />
              <label htmlFor="terms" className="text-sm text-muted-foreground">
                I agree to the terms and conditions
              </label>
            </div>
            {errors.termsAccepted && <p className="text-xs text-destructive">{errors.termsAccepted.message}</p>}

            <Button onClick={handleStepThree} className="w-full">
              Continue
            </Button>

            <Button
              variant="outline"
              onClick={() => setStep(2)}
              className="w-full"
            >
              Back
            </Button>
          </form>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
            <h2 className="text-2xl font-bold text-foreground">Account Created!</h2>
            <p className="text-muted-foreground">Welcome {formData.name}. Your account is ready.</p>

            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Go to Dashboard'
              )}
            </Button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <a href="/login" className="text-primary hover:underline">
            Login
          </a>
        </div>
      </Card>
    </div>
  );
}
