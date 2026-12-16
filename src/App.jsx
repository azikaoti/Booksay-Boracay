import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  Outlet,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppShell from "@/components/AppShell";
import AskKubo from "@/components/AskKubo";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import Home from "@/pages/Home";

const queryClient = new QueryClient();

const rootRoute = createRootRoute({
  errorComponent: DefaultCatchBoundary,
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});

const ComingSoon = ({ title, showKubo = false }) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold text-foreground">{title}</h1>
    <p className="mt-2 text-sm text-muted-foreground">Coming soon.</p>
    {showKubo ? (
      <div className="mt-4">
        <AskKubo topic={title} context={`User is on the ${title} screen.`} />
      </div>
    ) : null}
  </div>
);

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Home />,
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