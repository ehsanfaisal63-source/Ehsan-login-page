"use client";

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { signInWithEmailAndPassword, AuthError, signInWithPopup, GoogleAuthProvider, sendEmailVerification, signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

import { auth } from '@/lib/firebase';
import { loginSchema, type LoginSchema } from '@/lib/schemas';
import { saveUserToDb } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { AuthCard } from './auth-card';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

export function LoginForm() {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showResend, setShowResend] = useState(false);
  const router = useRouter();

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    startTransition(async () => {
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        await saveUserToDb({
          userId: user.uid,
          name: user.displayName || 'Anonymous',
          email: user.email || '',
        });
        router.push('/dashboard');
      } catch (error) {
        const authError = error as AuthError;
        if (authError.code === 'auth/popup-closed-by-user' || authError.code === 'auth/cancelled-popup-request') {
          return;
        }
        console.error('Google Sign-In Error:', error);
        setErrorMessage('Failed to sign in with Google. Please try again.');
      }
    });
  };

  const onSubmit = (values: LoginSchema) => {
    setErrorMessage(null);
    setShowResend(false);
    startTransition(async () => {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);

        if (!userCredential.user.emailVerified) {
          setShowResend(true);
          setErrorMessage("Please verify your email address to log in.");
          // Don't sign out immediately, so we can resend verification
          return;
        }

        router.push('/dashboard');
      } catch (error) {
        const authError = error as AuthError;
        switch (authError.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            setErrorMessage('Invalid email or password. Please try again.');
            break;
          case 'auth/invalid-email':
            setErrorMessage('Please enter a valid email address.');
            break;
          default:
            setErrorMessage('An unexpected error occurred. Please try again.');
            break;
        }
      }
    });
  };
  
  const handleResendVerification = () => {
    startTransition(async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          await sendEmailVerification(user);
          setErrorMessage("A new verification email has been sent.");
          setShowResend(false);
          await signOut(auth); // Sign out after sending so they have to log in again
        } catch (error) {
           setErrorMessage("Failed to send verification email. Please try again later.");
        }
      } else {
        setErrorMessage("Could not find user to send verification email. Please try logging in again.");
      }
    });
  }

  return (
    <AuthCard
      title="Welcome Back!"
      description="Log in to continue to your account"
      footerText="Don't have an account?"
      footerLink="/signup"
      footerLinkText="Sign Up"
      onGoogleSignIn={handleGoogleSignIn}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {errorMessage && (
            <Alert variant="destructive">
              <AlertTitle>Login Failed</AlertTitle>
              <AlertDescription>
                {errorMessage}
                {showResend && (
                   <Button variant="link" className="p-0 h-auto ml-1 text-white" onClick={handleResendVerification}>Resend verification email</Button>
                )}
              </AlertDescription>
            </Alert>
          )}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="name@example.com" {...field} className="pl-10" />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input type="password" placeholder="••••••••" {...field} className="pl-10" />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? <Loader2 className="animate-spin" /> : 'Log In'}
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
