"use client";

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Lock, Loader2 } from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile, AuthError, signInWithPopup, GoogleAuthProvider, sendEmailVerification } from 'firebase/auth';
import { useRouter } from 'next/navigation';

import { auth } from '@/lib/firebase';
import { signUpSchema, type SignUpSchema } from '@/lib/schemas';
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

export function SignUpForm() {
  const [isPending, startTransition] = useTransition();
  const [formMessage, setFormMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const router = useRouter();

  const form = useForm<SignUpSchema>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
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
        const dbResponse = await saveUserToDb({
          userId: user.uid,
          name: user.displayName || 'Anonymous',
          email: user.email || '',
        });

        if (dbResponse.success) {
           router.push('/dashboard');
        } else {
           setFormMessage({ type: 'error', text: dbResponse.message });
        }
      } catch (error) {
        const authError = error as AuthError;
        if (authError.code === 'auth/popup-closed-by-user' || authError.code === 'auth/cancelled-popup-request') {
          return;
        }
        console.error('Google Sign-In Error:', error);
        setFormMessage({ type: 'error', text: 'Failed to sign in with Google. Please try again.' });
      }
    });
  };

  const onSubmit = (values: SignUpSchema) => {
    setFormMessage(null);
    startTransition(async () => {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        const user = userCredential.user;
        
        await updateProfile(user, { displayName: values.name });
        await sendEmailVerification(user);

        const dbResponse = await saveUserToDb({
          userId: user.uid,
          name: values.name,
          email: values.email,
        });

        if (dbResponse.success) {
          setFormMessage({ type: 'success', text: 'Account created! Please check your email to verify your account before logging in.' });
          form.reset();
        } else {
          setFormMessage({ type: 'error', text: dbResponse.message });
        }

      } catch (error) {
        const authError = error as AuthError;
        switch (authError.code) {
          case 'auth/email-already-in-use':
            setFormMessage({ type: 'error', text: 'This email is already associated with an account.' });
            break;
          case 'auth/invalid-email':
            setFormMessage({ type: 'error', text: 'Please enter a valid email address.' });
            break;
          case 'auth/weak-password':
             setFormMessage({ type: 'error', text: 'The password is too weak. Please choose a stronger password.' });
            break;
          default:
            setFormMessage({ type: 'error', text: 'An unexpected error occurred. Please try again.' });
            break;
        }
      }
    });
  };

  return (
    <AuthCard
      title="Create an Account"
      description="Enter your details below to get started"
      footerText="Already have an account?"
      footerLink="/"
      footerLinkText="Log In"
      onGoogleSignIn={handleGoogleSignIn}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {formMessage && (
            <Alert variant={formMessage.type === 'error' ? 'destructive' : 'default'} className={formMessage.type === 'success' ? 'border-green-500 text-green-700 bg-green-50' : ''}>
              <AlertTitle>{formMessage.type === 'success' ? 'Success' : 'Sign-up Failed'}</AlertTitle>
              <AlertDescription>{formMessage.text}</AlertDescription>
            </Alert>
          )}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="John Doe" {...field} className="pl-10" />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
            {isPending ? <Loader2 className="animate-spin" /> : 'Sign Up'}
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
