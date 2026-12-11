import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "../../components/shared/DashboardShell";
import { SIGNIN_ROUTE } from "../../lib/auth-utils";
import { getSessionUser } from "../../services/core/auth.service";

async function AuthenticatedDashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect(SIGNIN_ROUTE);
  }

  return <DashboardShell user={user}>{children}</DashboardShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-slate-950">
          Loading workspace...
        </div>
      }
    >
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}
