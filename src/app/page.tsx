import { LoginForm } from '@/components/auth/login-form';

export default function Home() {
  return (
    <main className="w-full lg:grid lg:min-h-screen lg:grid-cols-2 xl:min-h-screen">
      <div className="flex items-center justify-center py-12">
        <LoginForm />
      </div>
      <div className="hidden bg-muted lg:block">
        <img
          src="https://picsum.photos/seed/1/1200/1200"
          alt="Placeholder"
          width="1920"
          height="1080"
          className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
          data-ai-hint="abstract office"
        />
      </div>
    </main>
  );
}
