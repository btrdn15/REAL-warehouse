import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">
                Хэрэглэгчийн нэр
              </Label>
              <Input
                id="username"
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
              <Label htmlFor="password" className="text-sm font-medium">
                Нууц үг
              </Label>
              <Input
                id="password"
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
              className="w-full mt-6"
              disabled={isLoading}
              data-testid="button-login"
            >
              {isLoading ? "Нэвтэрч байна..." : "Нэвтрэх"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
