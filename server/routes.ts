import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import ConnectPgSimple from "connect-pg-simple";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { pool } from "./db";
import { insertProductSchema, insertSaleSchema, updateProductSchema } from "@shared/schema";

const PgSession = ConnectPgSimple(session);

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  const sessionMiddleware = session({
    store: new PgSession({
      pool,
      tableName: "session",
      createTableIfMissing: true,
    }),
    secret: process.env.SESSION_SECRET || "agуулах-secret-key-2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 30 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
  });

  app.use(sessionMiddleware);

  const requireAuth = (req: Request, res: Response, next: Function) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Нэвтэрч орно уу" });
    }
    next();
  };

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Хэрэглэгчийн нэр болон нууц үг шаардлагатай" });
      }

      if (username.length < 3) {
        return res.status(400).json({ message: "Хэрэглэгчийн нэр дор хаяж 3 тэмдэгт байх ёстой" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "Нууц үг дор хаяж 6 тэмдэгт байх ёстой" });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Энэ хэрэглэгчийн нэр аль хэдийн ашиглагдсан" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        username,
        password: hashedPassword,
      });

      req.session.userId = user.id;
      res.status(201).json({ id: user.id, username: user.username });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Бүртгүүлэхэд алдаа гарлаа" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Хэрэглэгчийн нэр болон нууц үг шаардлагатай" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Хэрэглэгчийн нэр эсвэл нууц үг буруу байна" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Хэрэглэгчийн нэр эсвэл нууц үг буруу байна" });
      }

      req.session.userId = user.id;
      res.json({ id: user.id, username: user.username });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Нэвтрэх үед алдаа гарлаа" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Гарах үед алдаа гарлаа" });
      }
      res.json({ message: "Амжилттай гарлаа" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "Хэрэглэгч олдсонгүй" });
      }
      res.json({ id: user.id, username: user.username });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Алдаа гарлаа" });
    }
  });

  app.get("/api/products", requireAuth, async (req: Request, res: Response) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      console.error("Get products error:", error);
      res.status(500).json({ message: "Бараа татахад алдаа гарлаа" });
    }
  });

  app.get("/api/products/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Бараа олдсонгүй" });
      }
      res.json(product);
    } catch (error) {
      console.error("Get product error:", error);
      res.status(500).json({ message: "Алдаа гарлаа" });
    }
  });

  app.post("/api/products", requireAuth, async (req: Request, res: Response) => {
    try {
      const { name, initialQuantity } = req.body;
      
      if (!name || !initialQuantity || initialQuantity <= 0) {
        return res.status(400).json({ message: "Буруу өгөгдөл" });
      }

      const validatedData = insertProductSchema.parse({ name, initialQuantity });
      
      const existingProduct = await storage.getProductByName(name);
      
      if (existingProduct) {
        const updatedProduct = await storage.updateProduct(existingProduct.id, {
          initialQuantity: existingProduct.initialQuantity + initialQuantity,
          currentQuantity: existingProduct.currentQuantity + initialQuantity,
        });
        return res.json(updatedProduct);
      }
      
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error: any) {
      console.error("Create product error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Буруу өгөгдөл", errors: error.errors });
      }
      res.status(500).json({ message: "Бараа нэмэхэд алдаа гарлаа" });
    }
  });

  app.patch("/api/products/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = updateProductSchema.parse(req.body);
      const product = await storage.updateProduct(req.params.id, validatedData);
      if (!product) {
        return res.status(404).json({ message: "Бараа олдсонгүй" });
      }
      res.json(product);
    } catch (error: any) {
      console.error("Update product error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Буруу өгөгдөл", errors: error.errors });
      }
      res.status(500).json({ message: "Бараа шинэчлэхэд алдаа гарлаа" });
    }
  });

  app.post("/api/sales/complete", requireAuth, async (req: Request, res: Response) => {
    try {
      const { productId, price, quantity } = req.body;

      if (!productId || !price || !quantity) {
        return res.status(400).json({ message: "Бүх талбарыг бөглөнө үү" });
      }

      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Бараа олдсонгүй" });
      }

      if (product.currentQuantity < quantity) {
        return res.status(400).json({ message: "Агуулахад хангалттай бараа байхгүй" });
      }

      const total = price * quantity;
      const saleData = insertSaleSchema.parse({
        productId,
        productName: product.name,
        quantity,
        price,
        total,
      });

      const sale = await storage.createSale(saleData);
      
      const newQuantity = product.currentQuantity - quantity;
      await storage.updateProductQuantity(productId, newQuantity);

      res.json(sale);
    } catch (error: any) {
      console.error("Complete sale error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Буруу өгөгдөл", errors: error.errors });
      }
      res.status(500).json({ message: "Борлуулалт бүртгэхэд алдаа гарлаа" });
    }
  });

  app.get("/api/sales", requireAuth, async (req: Request, res: Response) => {
    try {
      const sales = await storage.getAllSales();
      res.json(sales);
    } catch (error) {
      console.error("Get sales error:", error);
      res.status(500).json({ message: "Борлуулалтын түүх татахад алдаа гарлаа" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
