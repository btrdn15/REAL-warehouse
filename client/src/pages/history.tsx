import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Download, Calendar, ShoppingCart } from "lucide-react";
import type { Sale } from "@shared/schema";

export default function History() {
  const { toast } = useToast();
  const { data: sales, isLoading } = useQuery<Sale[]>({
    queryKey: ["/api/sales"],
  });

  const handleDownloadCSV = () => {
    if (!sales || sales.length === 0) {
      toast({
        variant: "destructive",
        title: "Алдаа",
        description: "Татах өгөгдөл байхгүй байна",
      });
      return;
    }

    const headers = ["Барааны нэр", "Үнэ (₮)", "Тоо ширхэг", "Нийт (₮)", "Огноо", "Цаг"];
    const rows = sales.map((sale) => {
      const date = new Date(sale.createdAt);
      const formattedDate = date.toLocaleDateString("mn-MN");
      const formattedTime = date.toLocaleTimeString("mn-MN");

      return [
        `"${sale.productName}"`,
        sale.price,
        sale.quantity,
        sale.total,
        formattedDate,
        formattedTime,
      ];
    });

    const csv = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", `borluulalt-${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Амжилттай",
      description: "Файл амжилттай татагдлаа",
    });
  };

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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Борлуулалтын түүх</h2>
          <p className="text-muted-foreground mt-1">Бүх хийгдсэн борлуулалтын бүртгэл</p>
        </div>
        <Button
          onClick={handleDownloadCSV}
          disabled={!sales || sales.length === 0}
          data-testid="button-download-csv"
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          CSV татах
        </Button>
      </div>

      {!sales || sales.length === 0 ? (
        <Card className="p-12">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <ShoppingCart className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold">Борлуулалт байхгүй</h3>
            <p className="text-muted-foreground">
              Одоохондоо борлуулалт хийгдээгүй байна
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-semibold">Барааны нэр</th>
                  <th className="text-right p-3 font-semibold">Үнэ</th>
                  <th className="text-right p-3 font-semibold">Тоо</th>
                  <th className="text-right p-3 font-semibold">Нийт</th>
                  <th className="text-left p-3 font-semibold">Огноо</th>
                  <th className="text-left p-3 font-semibold">Цаг</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale, index) => {
                  const date = new Date(sale.createdAt);
                  const formattedDate = date.toLocaleDateString("mn-MN");
                  const formattedTime = date.toLocaleTimeString("mn-MN");

                  return (
                    <tr
                      key={sale.id}
                      className="border-b hover:bg-muted/30 transition-colors"
                      data-testid={`row-sale-${index}`}
                    >
                      <td className="p-3 font-medium" data-testid={`text-product-name-${sale.id}`}>
                        {sale.productName}
                      </td>
                      <td className="text-right p-3 text-muted-foreground" data-testid={`text-price-${sale.id}`}>
                        {sale.price.toLocaleString()}₮
                      </td>
                      <td className="text-right p-3 text-muted-foreground" data-testid={`text-quantity-${sale.id}`}>
                        {sale.quantity}
                      </td>
                      <td className="text-right p-3 font-semibold" data-testid={`text-total-${sale.id}`}>
                        {sale.total.toLocaleString()}₮
                      </td>
                      <td className="p-3 text-muted-foreground flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span data-testid={`text-date-${sale.id}`}>{formattedDate}</span>
                      </td>
                      <td className="p-3 text-muted-foreground" data-testid={`text-time-${sale.id}`}>
                        {formattedTime}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Нийт борлуулалт</p>
                <p className="text-2xl font-bold">{sales.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Нийт үнэ</p>
                <p className="text-2xl font-bold">
                  {sales.reduce((sum, sale) => sum + sale.total, 0).toLocaleString()}₮
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Нийт тоо</p>
                <p className="text-2xl font-bold">
                  {sales.reduce((sum, sale) => sum + sale.quantity, 0)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Дундаж үнэ</p>
                <p className="text-2xl font-bold">
                  {Math.round(sales.reduce((sum, sale) => sum + sale.total, 0) / sales.length).toLocaleString()}₮
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
