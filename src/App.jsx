import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  Outlet,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppShell from "@/components/AppShell";
import Home from "@/pages/Home";

const queryClient = new QueryClient();

const rootRoute = createRootRoute({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});

const ComingSoon = ({ title }) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold text-foreground">{title}</h1>
    <p className="mt-2 text-sm text-muted-foreground">Coming soon.</p>
  </div>
);

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Home />,
});

const socialRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/social",
  component: () => <ComingSoon title="Social" />,
});

const leaguesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/leagues",
  component: () => <ComingSoon title="Leagues" />,
});

const shopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/shop",
  component: () => <ComingSoon title="Shop" />,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: () => <ComingSoon title="Profile" />,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: () => <ComingSoon title="Settings" />,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  socialRoute,
  leaguesRoute,
  shopRoute,
  profileRoute,
  settingsRoute,
]);

const router = createRouter({ routeTree });

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}