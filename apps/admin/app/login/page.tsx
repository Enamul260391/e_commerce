import { T } from "@repo/ui";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto mt-16 max-w-sm space-y-6 p-4">
      <h1 className="text-2xl font-bold"><T k="অ্যাডমিন লগইন" /></h1>
      <p className="text-xs text-muted"><T k="ডেমো অ্যাকাউন্ট: owner/manager/staff@deshstore．example ও super@platform．example — সবগুলোর পাসওয়ার্ড demo1234।" /></p>
      <LoginForm />
    </div>
  );
}
