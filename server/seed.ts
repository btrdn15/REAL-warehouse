import bcrypt from "bcrypt";
import { storage } from "./storage";

async function seedAdminUser() {
  try {
    const adminUsername = "admin";
    const existingAdmin = await storage.getUserByUsername(adminUsername);
    
    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    const adminPassword = "admin123";
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    await storage.createUser({
      username: adminUsername,
      password: hashedPassword,
    });

    console.log("✅ Admin user created successfully!");
    console.log("Username: admin");
    console.log("Password: admin123");
    console.log("\n⚠️  IMPORTANT: Change the admin password after first login!");
    
  } catch (error) {
    console.error("Error seeding admin user:", error);
    throw error;
  }
}

seedAdminUser()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
