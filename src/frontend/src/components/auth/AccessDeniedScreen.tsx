import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';
import LoginButton from './LoginButton';

export default function AccessDeniedScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-accent/5">
      <Card className="max-w-md w-full shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8 text-destructive" />
          </div>
          <div>
            <CardTitle className="text-2xl">Authentication Required</CardTitle>
            <CardDescription className="mt-2">
              Please log in to access your schedule and start planning your days.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center pb-6">
          <LoginButton />
        </CardContent>
      </Card>
    </div>
  );
}
