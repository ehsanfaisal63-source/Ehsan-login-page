"use client";

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { signInWithEmailAndPassword, AuthError, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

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
        window.location.href = 'https://ehsan.42web.io/ESW/';
      } catch (error) {
        const authError = error as AuthError;
        if (authError.code === 'auth/popup-closed-by-user' || authError.code === 'auth/cancelled-popup-request') {
          // User closed the popup, do nothing or show a subtle message
          return;
        }
        console.error('Google Sign-In Error:', error);
        setErrorMessage('Failed to sign in with Google. Please try again.');
      }
    });
  };

  const onSubmit = (values: LoginSchema) => {
    setErrorMessage(null);
    startTransition(async () => {
      try {
        await signInWithEmailAndPassword(auth, values.email, values.password);
        window.location.href = 'https://ehsan.42web.io/ESW/';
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
              <AlertDescription>{errorMessage}</AlertDescription>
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
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                    <Input placeholder="name@example.com" {...field} className="pl-10 bg-transparent border-white/20 placeholder:text-gray-300" />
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
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                    <Input type="password" placeholder="••••••••" {...field} className="pl-10 bg-transparent border-white/20 placeholder:text-gray-300" />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isPending}>
            {isPending ? <Loader2 className="animate-spin" /> : 'Log In'}
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
