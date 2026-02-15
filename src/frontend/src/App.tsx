import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AppLayout from './components/layout/AppLayout';
import AuthGate from './components/auth/AuthGate';
import ProfileSetupDialog from './components/auth/ProfileSetupDialog';
import DayView from './pages/DayView';
import WeekView from './pages/WeekView';
import { createContext, useContext, useState, ReactNode } from 'react';

// Create a context for shared date state
interface DateContextType {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
}

const DateContext = createContext<DateContextType | undefined>(undefined);

export function useDateContext() {
  const context = useContext(DateContext);
  if (!context) {
    throw new Error('useDateContext must be used within DateProvider');
  }
  return context;
}

function DateProvider({ children }: { children: ReactNode }) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  return (
    <DateContext.Provider value={{ selectedDate, setSelectedDate }}>
      {children}
    </DateContext.Provider>
  );
}

// Root component that manages shared state
function RootComponent() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthGate>
        <ProfileSetupDialog />
        <DateProvider>
          <AppLayoutWrapper>
            <Outlet />
          </AppLayoutWrapper>
        </DateProvider>
      </AuthGate>
      <Toaster />
    </ThemeProvider>
  );
}

function AppLayoutWrapper({ children }: { children: ReactNode }) {
  const { selectedDate, setSelectedDate } = useDateContext();
  return (
    <AppLayout selectedDate={selectedDate} onDateChange={setSelectedDate}>
      {children}
    </AppLayout>
  );
}

// Create a root route with the layout
const rootRoute = createRootRoute({
  component: RootComponent,
});

// Create routes
const dayRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DayView,
});

const weekRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/week',
  component: WeekView,
});

// Create the route tree
const routeTree = rootRoute.addChildren([dayRoute, weekRoute]);

// Create the router
const router = createRouter({ routeTree });

// Register the router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
