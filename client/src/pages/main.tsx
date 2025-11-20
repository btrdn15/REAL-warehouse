import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Search, Calculator } from "lucide-react";
import type { Product } from "@shared/schema";

export default function Main() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [salesData, setSalesData] = useState<Record<string, { price: number; quantity: number }>>({});

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const completeSaleMutation = useMutation({
    mutationFn: async ({ productId, price, quantity }: { productId: string; price: number; quantity: number }) => {
      return apiRequest("POST", "/api/sales/complete", { productId, price, quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Амжилттай",
        description: "Борлуулалт амжилттай бүртгэгдлээ",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Алдаа гарлаа",
        description: error.message || "Борлуулалт бүртгэхэд алдаа гарлаа",
      });
    },
  });

  const handleComplete = (product: Product) => {
    const saleData = salesData[product.id];
    if (!saleData || !saleData.price || !saleData.quantity) {
      toast({
        variant: "destructive",
        title: "Анхааруулга",
        description: "Үнэ болон тоо ширхэг оруулна уу",
      });
      return;
    }

    if (saleData.quantity > product.currentQuantity) {
      toast({
        variant: "destructive",
        title: "Алдаа",
        description: "Агуулахад хангалттай бараа байхгүй байна",
      });
      return;
    }

    completeSaleMutation.mutate({
      productId: product.id,
      price: saleData.price,
      quantity: saleData.quantity,
    });

    setSalesData((prev) => {
      const newData = { ...prev };
      delete newData[product.id];
      return newData;
    });
  };

  const updateSaleData = (productId: string, field: "price" | "quantity", value: string) => {
    const numValue = value === "" ? 0 : parseInt(value, 10);
    if (isNaN(numValue)) return;

    setSalesData((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [field]: numValue,
      },
    }));
  };

  const filteredProducts = products?.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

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

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Бараа хайх..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-12 text-base rounded-full"
          data-testid="input-search"
        />
      </div>

      {filteredProducts.length === 0 ? (
        <Card className="p-12">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold">Бараа олдсонгүй</h3>
            <p className="text-muted-foreground">
              {searchQuery ? "Хайлтад тохирох бараа олдсонгүй" : "Агуулахад бараа байхгүй байна"}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product, index) => {
            const saleData = salesData[product.id] || { price: 0, quantity: 0 };
            const total = saleData.price * saleData.quantity;

            return (
              <Card key={product.id} className="p-4" data-testid={`card-product-${product.id}`}>
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-semibold text-muted-foreground" data-testid={`text-index-${index + 1}`}>
                        {index + 1}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-base truncate" data-testid={`text-name-${product.id}`}>
                        {product.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Үлдэгдэл: <span className="font-medium" data-testid={`text-stock-${product.id}`}>{product.currentQuantity}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 lg:gap-4">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Үнэ"
                        value={saleData.price || ""}
                        onChange={(e) => updateSaleData(product.id, "price", e.target.value)}
                        className="w-28 h-9 text-right"
                        data-testid={`input-price-${product.id}`}
                        min="0"
                      />
                      <span className="text-sm text-muted-foreground">₮</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Тоо"
                        value={saleData.quantity || ""}
                        onChange={(e) => updateSaleData(product.id, "quantity", e.target.value)}
                        className="w-24 h-9 text-right"
                        data-testid={`input-quantity-${product.id}`}
                        min="0"
                        max={product.currentQuantity}
                      />
                      <span className="text-sm text-muted-foreground">ш</span>
                    </div>

                    {total > 0 && (
                      <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-md">
                        <Calculator className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold text-lg" data-testid={`text-total-${product.id}`}>
                          {total.toLocaleString()}₮
                        </span>
                      </div>
                    )}

                    <Button
                      onClick={() => handleComplete(product)}
                      disabled={!saleData.price || !saleData.quantity || completeSaleMutation.isPending}
                      data-testid={`button-complete-${product.id}`}
                      className="sm:w-auto"
                    >
                      Дуусгах
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
