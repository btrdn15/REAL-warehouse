import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      if (response.ok) {
        await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        setLocation("/");
      } else {
        const error = await response.json();
        toast({
          variant: "destructive",
          title: "Нэвтрэх амжилтгүй",
          description: error.message || "Хэрэглэгчийн нэр эсвэл нууц үг буруу байна",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Алдаа гарлаа",
        description: "Серверт холбогдоход алдаа гарлаа",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Алдаа",
        description: "Нууц үг тохирохгүй байна",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      if (response.ok) {
        await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        setLocation("/");
        toast({
          title: "Амжилттай",
          description: "Бүртгүүлэлт амжилттай болсон",
        });
      } else {
        const error = await response.json();
        toast({
          variant: "destructive",
          title: "Бүртгүүлэх амжилтгүй",
          description: error.message || "Бүртгүүлэхэд алдаа гарлаа",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Алдаа гарлаа",
        description: "Серверт холбогдоход алдаа гарлаа",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-bold text-center">
            Агуулах Систем
          </CardTitle>
          <CardDescription className="text-center text-base">
            Бараа материалын удирдлагын систем
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login" data-testid="tab-login">
                Нэвтрэх
              </TabsTrigger>
              <TabsTrigger value="signup" data-testid="tab-signup">
                Бүртгүүлэх
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-6 mt-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-username" className="text-sm font-medium">
                    Хэрэглэгчийн нэр
                  </Label>
                  <Input
                    id="login-username"
                    type="text"
                    placeholder="Хэрэглэгчийн нэр оруулна уу"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={isLoading}
                    data-testid="input-login-username"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password" className="text-sm font-medium">
                    Нууц үг
                  </Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Нууц үг оруулна уу"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    data-testid="input-login-password"
                    className="h-11"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                  data-testid="button-login"
                >
                  {isLoading ? "Нэвтэрч байна..." : "Нэвтрэх"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="space-y-6 mt-6">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-username" className="text-sm font-medium">
                    Хэрэглэгчийн нэр
                  </Label>
                  <Input
                    id="signup-username"
                    type="text"
                    placeholder="Хэрэглэгчийн нэр оруулна уу"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={isLoading}
                    data-testid="input-signup-username"
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">
                    Дор хаяж 3 тэмдэгт байх ёстой
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-sm font-medium">
                    Нууц үг
                  </Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="Нууц үг оруулна уу"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    data-testid="input-signup-password"
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">
                    Дор хаяж 6 тэмдэгт байх ёстой
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password" className="text-sm font-medium">
                    Нууц үг баталгаажуулах
                  </Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="Нууц үг дахин оруулна уу"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    data-testid="input-confirm-password"
                    className="h-11"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                  data-testid="button-signup"
                >
                  {isLoading ? "Бүртгүүлж байна..." : "Бүртгүүлэх"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
