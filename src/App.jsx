import { useEffect, useState } from "react";
import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  Outlet,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProgressProvider } from "@/context/ProgressContext";
import { SessionTimerProvider } from "@/context/SessionTimerContext";
import AppShell from "@/components/AppShell";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import SignInGate, { loadActiveAccount } from "@/components/SignInGate";
import Home from "@/pages/Home";
import Admin from "@/pages/Admin";
import Decks from "@/pages/Decks";
import DeckDetail from "@/pages/DeckDetail";
import Focus from "@/pages/Focus";
import Games from "@/pages/Games";
import EndlessGame from "@/pages/EndlessGame";
import WordRace from "@/pages/WordRace";
import ReadingRelay from "@/pages/ReadingRelay";
import WordRunner from "@/pages/WordRunner";
import VocabGame from "@/pages/VocabGame";
import WordleGame from "@/pages/WordleGame";
import Learn from "@/pages/Learn";
import TermPicker from "@/pages/TermPicker";
import TopicList from "@/pages/TopicList";
import TopicPage from "@/pages/TopicPage";
import Notes from "@/pages/Notes";
import Practice from "@/pages/Practice";
import PracticeQuiz from "@/pages/PracticeQuiz";
import Profile from "@/pages/Profile";
import Quests from "@/pages/Quests";
import Reading from "@/pages/Reading";
import PassagePage from "@/pages/PassagePage";
import Settings from "@/pages/Settings";
import Shop from "@/pages/Shop";
import BrainBoost from "@/pages/BrainBoost";

const queryClient = new QueryClient();

const rootRoute = createRootRoute({
  errorComponent: DefaultCatchBoundary,
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Home />,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: () => <Admin />,
});

const decksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/decks",
  component: () => <Decks />,
});

const deckDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/decks/$deckId",
  component: () => <DeckDetail />,
});

const focusRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/focus",
  component: () => <Focus />,
});

const gamesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games",
  component: () => <Games />,
});

const gamesEndlessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games/endless",
  component: () => <EndlessGame />,
});

const gamesRaceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games/race",
  component: () => <WordRace />,
});

const gamesReadingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games/reading",
  component: () => <ReadingRelay />,
});

const gamesRunnerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games/runner",
  component: () => <WordRunner />,
});

const gamesVocabRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games/vocab",
  component: () => <VocabGame />,
});

const gamesWordleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games/wordle",
  component: () => <WordleGame />,
});

const learnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/learn",
  component: () => <Learn />,
});

const learnGradeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/learn/$grade",
  component: () => <TermPicker />,
});

const learnTermRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/learn/$grade/$term",
  component: () => <TopicList />,
});

const learnTopicRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/learn/$grade/$term/$topicId",
  component: () => <TopicPage />,
});

const notesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/notes",
  component: () => <Notes />,
});

const practiceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/practice",
  component: () => <Practice />,
});

const practiceTopicRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/practice/$topicId",
  component: () => <PracticeQuiz />,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: () => <Profile />,
});

const questsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/quests",
  component: () => <Quests />,
});

const readingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reading",
  component: () => <Reading />,
});

const readingPassageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reading/$passageId",
  component: () => <PassagePage />,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: () => <Settings />,
});

const boostRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/boost",
  component: () => <BrainBoost />,
});

const shopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/shop",
  component: () => <Shop />,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  adminRoute,
  decksRoute,
  deckDetailRoute,
  focusRoute,
  gamesRoute,
  gamesEndlessRoute,
  gamesRaceRoute,
  gamesReadingRoute,
  gamesRunnerRoute,
  gamesVocabRoute,
  gamesWordleRoute,
  learnRoute,
  learnGradeRoute,
  learnTermRoute,
  learnTopicRoute,
  notesRoute,
  practiceRoute,
  practiceTopicRoute,
  profileRoute,
  questsRoute,
  readingRoute,
  readingPassageRoute,
  settingsRoute,
  boostRoute,
  shopRoute,
]);

const router = createRouter({ routeTree });

export default function App() {
  const [, setAccount] = useState(() => loadActiveAccount());

  useEffect(() => {
    const saved = window.localStorage.getItem("sb-theme") === "dark";
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ProgressProvider>
        <SessionTimerProvider>
          <SignInGate onSignedIn={setAccount}>
            <RouterProvider router={router} />
          </SignInGate>
        </SessionTimerProvider>
      </ProgressProvider>
    </QueryClientProvider>
  );
}
