import { 
  users, 
  products, 
  sales,
  type User, 
  type InsertUser,
  type Product,
  type InsertProduct,
  type UpdateProduct,
  type Sale,
  type InsertSale
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllProducts(userId: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductByName(name: string, userId: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct, userId: string): Promise<Product>;
  updateProduct(id: string, updates: UpdateProduct): Promise<Product | undefined>;
  
  createSale(sale: InsertSale, userId: string): Promise<Sale>;
  getAllSales(userId: string): Promise<Sale[]>;
  updateProductQuantity(id: string, quantity: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllProducts(userId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.userId, userId)).orderBy(products.createdAt);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getProductByName(name: string, userId: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(and(eq(products.name, name), eq(products.userId, userId)));
    return product || undefined;
  }

  async createProduct(insertProduct: InsertProduct, userId: string): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values({
        ...insertProduct,
        userId,
        currentQuantity: insertProduct.initialQuantity,
      })
      .returning();
    return product;
  }

  async updateProduct(id: string, updates: UpdateProduct): Promise<Product | undefined> {
    const [product] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return product || undefined;
  }

  async createSale(insertSale: InsertSale, userId: string): Promise<Sale> {
    const [sale] = await db
      .insert(sales)
      .values({
        ...insertSale,
        userId,
      })
      .returning();
    return sale;
  }

  async getAllSales(userId: string): Promise<Sale[]> {
    return await db.select().from(sales).where(eq(sales.userId, userId)).orderBy(desc(sales.createdAt));
  }

  async updateProductQuantity(id: string, quantity: number): Promise<void> {
    await db
      .update(products)
      .set({ currentQuantity: quantity })
      .where(eq(products.id, id));
  }
}

export const storage = new DatabaseStorage();
