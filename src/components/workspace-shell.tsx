import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  LayoutGrid,
  Plus,
  Palette,
  Film,
  Sun,
  Moon,
  LogOut,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarGroup,
} from "./ui/sidebar";
import { Button } from "./ui/button";
import { brandOptions } from "@/lib/campaign-queries";
import { supabase } from "@/integrations/supabase/client";

function CreditBalance({ userId }: { userId: string }) {
  const { data } = useSuspenseQuery(brandOptions(userId));
  return (
    <div className="mx-3 rounded-xl border border-primary/20 bg-primary/5 p-4 group-data-[collapsible=icon]:hidden">
      <div className="flex items-center gap-2 text-xs font-semibold">
        <Sparkles className="size-4 text-primary" />
        <span>Listing Credits</span>
        <span className="ml-auto rounded-md bg-primary px-2 py-0.5 text-primary-foreground">
          {data.credits_balance ?? 0}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Your next great campaign starts here.
      </p>
    </div>
  );
}
export function WorkspaceShell({
  userId,
  email,
  children,
}: {
  userId: string;
  email: string;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }
  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    const { error } = await supabase.auth.signOut();
    if (!error) await navigate({ to: "/auth", replace: true });
  }
  const nav = [
    { to: "/" as const, label: "Dashboard", icon: LayoutGrid },
    { to: "/new" as const, label: "New Campaign", icon: Plus },
    { to: "/brand-kit" as const, label: "Brand Kit", icon: Palette },
  ];
  const page =
    pathname === "/new"
      ? "New Campaign"
      : pathname === "/brand-kit"
        ? "Brand Kit"
        : pathname.startsWith("/campaign/")
          ? "Campaign Studio"
          : "Dashboard";
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="px-4 py-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Film className="size-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight group-data-[collapsible=icon]:hidden">
              ReelKit<span className="text-primary">.</span>
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="px-3">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground group-data-[collapsible=icon]:hidden">
              Workspace
            </p>
            <SidebarMenu>
              {nav.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.to}
                    tooltip={item.label}
                    className="h-11 rounded-lg px-3 font-medium"
                  >
                    <Link to={item.to}>
                      <item.icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <div className="mt-auto pb-4">
            <Suspense fallback={<p className="px-6 text-xs">Loading credits…</p>}>
              <CreditBalance userId={userId} />
            </Suspense>
          </div>
        </SidebarContent>
        <SidebarFooter className="border-t p-3">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {email.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-xs font-semibold">{email}</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Agent workspace</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
              onClick={logout}
              className="shrink-0 group-data-[collapsible=icon]:hidden"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-background">
        <header className="flex h-16 items-center justify-between border-b bg-card/70 px-4 md:px-8">
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <span className="h-4 border-l" />
            <span className="text-sm text-muted-foreground">Workspace</span>
            <span className="text-muted-foreground/50">/</span>
            <span className="text-sm font-semibold">{page}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
              <span className="size-1.5 rounded-full bg-success" />
              All systems ready
              <ArrowUpRight className="size-3" />
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-5 md:p-8 lg:p-10">{children}</main>
        <footer className="mt-auto flex justify-between border-t px-8 py-5 text-[11px] text-muted-foreground">
          <span>Made for your next listing.</span>
          <span>ReelKit · Your campaign workspace</span>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}
