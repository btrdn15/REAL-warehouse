import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Package, Minus } from "lucide-react";
import type { Product } from "@shared/schema";

export default function Warehouse() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    quantity: 0,
  });

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const addProductMutation = useMutation({
    mutationFn: async (data: { name: string; quantity: number }) => {
      return apiRequest("POST", "/api/products", { name: data.name, initialQuantity: data.quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setIsAddDialogOpen(false);
      setFormData({ name: "", quantity: 0 });
      toast({
        title: "Амжилттай",
        description: "Бараа амжилттай нэмэгдлээ",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Алдаа гарлаа",
        description: error.message || "Бараа нэмэхэд алдаа гарлаа",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { name?: string; initialQuantity?: number; currentQuantity?: number } }) => {
      return apiRequest("PATCH", `/api/products/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setEditingProduct(null);
      toast({
        title: "Амжилттай",
        description: "Бараа амжилттай шинэчлэгдлээ",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Алдаа гарлаа",
        description: error.message || "Бараа шинэчлэхэд алдаа гарлаа",
      });
    },
  });

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.quantity <= 0) {
      toast({
        variant: "destructive",
        title: "Анхааруулга",
        description: "Бүх талбарыг бөглөнө үү",
      });
      return;
    }
    addProductMutation.mutate({ name: formData.name, quantity: formData.quantity });
  };

  const handleUpdateProduct = (product: Product, field: "name" | "currentQuantity", value: string | number) => {
    const updateData: any = {};
    if (field === "name") {
      updateData.name = value as string;
    } else if (field === "currentQuantity") {
      const numValue = typeof value === "string" ? parseInt(value, 10) : value;
      if (isNaN(numValue) || numValue < 0) return;
      updateData.currentQuantity = numValue;
    }
    updateProductMutation.mutate({ id: product.id, data: updateData });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Ачааллаж байна...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Агуулах</h2>
          <p className="text-muted-foreground mt-1">Бүх барааны жагсаалт болон удирдлага</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-product">
              <Plus className="h-4 w-4 mr-2" />
              Бараа нэмэх
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Шинэ бараа нэмэх</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Барааны нэр</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Барааны нэр оруулна уу"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  data-testid="input-product-name"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Тоо ширхэг</Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="Тоо ширхэг оруулна уу"
                  value={formData.quantity || ""}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value, 10) || 0 })}
                  min="1"
                  required
                  data-testid="input-product-quantity"
                  className="h-11"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                  className="flex-1"
                  data-testid="button-cancel"
                >
                  Болих
                </Button>
                <Button
                  type="submit"
                  disabled={addProductMutation.isPending}
                  className="flex-1"
                  data-testid="button-submit"
                >
                  {addProductMutation.isPending ? "Нэмж байна..." : "Нэмэх"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {!products || products.length === 0 ? (
        <Card className="p-12">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Package className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold">Агуулах хоосон байна</h3>
            <p className="text-muted-foreground">
              Эхлээд бараа нэмнэ үү
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {products.map((product, index) => (
            <Card key={product.id} className="p-4" data-testid={`card-warehouse-${product.id}`}>
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                    <span className="text-lg font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    {editingProduct?.id === product.id ? (
                      <Input
                        type="text"
                        value={editingProduct.name}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        onBlur={() => {
                          if (editingProduct.name !== product.name) {
                            handleUpdateProduct(product, "name", editingProduct.name);
                          } else {
                            setEditingProduct(null);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleUpdateProduct(product, "name", editingProduct.name);
                          } else if (e.key === "Escape") {
                            setEditingProduct(null);
                          }
                        }}
                        autoFocus
                        className="h-9"
                        data-testid={`input-edit-name-${product.id}`}
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-base" data-testid={`text-warehouse-name-${product.id}`}>
                          {product.name}
                        </h3>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingProduct(product)}
                          className="h-7 w-7"
                          data-testid={`button-edit-${product.id}`}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    <div className="flex gap-4 items-center text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Үлдэгдэл: </span>
                        <span className="font-semibold text-primary" data-testid={`text-current-${product.id}`}>{product.currentQuantity}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleUpdateProduct(product, "currentQuantity", Math.max(0, product.currentQuantity - 1))}
                          className="h-7 w-7"
                          data-testid={`button-decrease-${product.id}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleUpdateProduct(product, "currentQuantity", product.currentQuantity + 1)}
                          className="h-7 w-7"
                          data-testid={`button-increase-${product.id}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
