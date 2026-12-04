import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { LoginPage } from "@/features/auth/login-page";
import { FormShellPage } from "@/features/budget/form-shell-page";
import { DashboardPage } from "@/features/accounting/dashboard-page";
import { SettingsPage } from "@/features/settings/settings-page";
import { NotFoundPage } from "@/app/not-found";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "forms/:code", element: <FormShellPage /> },
      { path: "settings", element: <SettingsPage /> }
    ]
  },
  { path: "/forms", element: <Navigate to="/forms/BGT-AGR-01" replace /> },
  { path: "*", element: <NotFoundPage /> }
]);
