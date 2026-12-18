import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto mt-16 max-w-sm space-y-6 p-4">
      <h1 className="text-2xl font-bold">অ্যাডমিন লগইন</h1>
      <LoginForm />
    </div>
  );
}
