import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient, getQueryFn } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Package, ShoppingCart, LogOut, History } from "lucide-react";
import Login from "@/pages/login";
import Main from "@/pages/main";
import Warehouse from "@/pages/warehouse";
import HistoryPage from "@/pages/history";
import NotFound from "@/pages/not-found";

function AuthenticatedLayout() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      queryClient.clear();
      setLocation("/login");
      toast({
        title: "Амжилттай",
        description: "Системээс гарлаа",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Алдаа гарлаа",
        description: "Гарахад алдаа гарлаа",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold">Агуулах Систем</h1>
            <nav className="hidden md:flex items-center gap-2">
              <Button
                variant={location === "/" ? "secondary" : "ghost"}
                onClick={() => setLocation("/")}
                data-testid="link-main"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Борлуулалт
              </Button>
              <Button
                variant={location === "/warehouse" ? "secondary" : "ghost"}
                onClick={() => setLocation("/warehouse")}
                data-testid="link-warehouse"
              >
                <Package className="h-4 w-4 mr-2" />
                Агуулах
              </Button>
              <Button
                variant={location === "/history" ? "secondary" : "ghost"}
                onClick={() => setLocation("/history")}
                data-testid="link-history"
              >
                <History className="h-4 w-4 mr-2" />
                Түүх
              </Button>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user.username}
            </span>
            <Button
              variant="outline"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Гарах
            </Button>
          </div>
        </div>
        <nav className="md:hidden border-t">
          <div className="container mx-auto px-4 py-2 flex gap-2 overflow-x-auto">
            <Button
              variant={location === "/" ? "secondary" : "ghost"}
              onClick={() => setLocation("/")}
              className="flex-1 min-w-max"
              data-testid="link-main-mobile"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Борлуулалт
            </Button>
            <Button
              variant={location === "/warehouse" ? "secondary" : "ghost"}
              onClick={() => setLocation("/warehouse")}
              className="flex-1 min-w-max"
              data-testid="link-warehouse-mobile"
            >
              <Package className="h-4 w-4 mr-2" />
              Агуулах
            </Button>
            <Button
              variant={location === "/history" ? "secondary" : "ghost"}
              onClick={() => setLocation("/history")}
              className="flex-1 min-w-max"
              data-testid="link-history-mobile"
            >
              <History className="h-4 w-4 mr-2" />
              Түүх
            </Button>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Switch>
          <Route path="/" component={Main} />
          <Route path="/warehouse" component={Warehouse} />
          <Route path="/history" component={HistoryPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [isLoading, user, setLocation]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Ачааллаж байна...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route>
        <ProtectedRoute>
          <AuthenticatedLayout />
        </ProtectedRoute>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
