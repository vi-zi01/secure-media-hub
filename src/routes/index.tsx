import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Welcome" }, { name: "description", content: "Sign in to get started." }] }),
  component: Index,
});

function Index() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Welcome</h1>
      <p className="max-w-md text-muted-foreground">Sign in or create an account to get started.</p>
      <div className="flex gap-3">
        <Button asChild><Link to="/auth">Sign in</Link></Button>
        <Button asChild variant="outline"><Link to="/dashboard">Go to dashboard</Link></Button>
      </div>
    </div>
  );
}
