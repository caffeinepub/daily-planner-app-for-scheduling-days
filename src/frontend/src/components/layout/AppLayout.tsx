import { Calendar, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import LoginButton from '../auth/LoginButton';
import { SiCaffeine } from 'react-icons/si';

interface AppLayoutProps {
  children: React.ReactNode;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
}

export default function AppLayout({ children, selectedDate, onDateChange }: AppLayoutProps) {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const handleTodayClick = () => {
    onDateChange(new Date());
    if (currentPath !== '/') {
      navigate({ to: '/' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-accent/5">
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg">
                  <Calendar className="w-5 h-5 text-primary-foreground" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                  DayFlow
                </h1>
              </div>

              <nav className="hidden md:flex items-center gap-2">
                <Button
                  variant={currentPath === '/' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => navigate({ to: '/' })}
                  className="gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Day
                </Button>
                <Button
                  variant={currentPath === '/week' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => navigate({ to: '/week' })}
                  className="gap-2"
                >
                  <CalendarDays className="w-4 h-4" />
                  Week
                </Button>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleTodayClick}>
                Today
              </Button>
              <LoginButton />
            </div>
          </div>

          {/* Mobile navigation */}
          <nav className="md:hidden flex items-center gap-2 mt-3">
            <Button
              variant={currentPath === '/' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => navigate({ to: '/' })}
              className="gap-2 flex-1"
            >
              <Calendar className="w-4 h-4" />
              Day
            </Button>
            <Button
              variant={currentPath === '/week' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => navigate({ to: '/week' })}
              className="gap-2 flex-1"
            >
              <CalendarDays className="w-4 h-4" />
              Week
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">{children}</main>

      <footer className="border-t border-border/40 bg-card/30 backdrop-blur-sm py-6 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} DayFlow. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              Built with <SiCaffeine className="w-4 h-4 text-primary" /> using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                  window.location.hostname
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:text-primary transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
