import "dotenv/config";
import { prisma } from "../config/database.config";
import { UserUtils } from "../models/user.model";

// Example seeder for creating initial users
const seedUsers = async () => {
  console.log("Seeding database started...");

  try {
    // Create an admin user if it doesn't exist
    const adminEmail = "admin@example.com";
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
    });

    if (!existingAdmin) {
      const hashedPassword = await UserUtils.hashPassword("admin123");
      const adminUser = await prisma.user.create({
        data: {
          firstName: "Admin",
          lastName: "User",
          email: adminEmail,
          password: hashedPassword,
          isActive: true,
          isEmailVerified: true,
          role: "ADMIN",
          bio: "System administrator",
          timezone: "UTC",
        },
      });
      console.log(`Admin user created with ID: ${adminUser.id}`);
      console.log(`  - Email: ${adminEmail}`);
      console.log(`  - Password: admin123`);
      console.log(`  - Role: ADMIN`);
    } else {
      console.log("Admin user already exists.");
    }

    // Create a few test users
    const testUsers = [
      {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        role: "USER",
        bio: "Software developer",
        jobTitle: "Frontend Developer",
        company: "Tech Corp",
      },
      {
        firstName: "Jane",
        lastName: "Smith",
        email: "jane@example.com",
        role: "USER",
        bio: "UX Designer with 5 years experience",
        jobTitle: "UX Designer",
        company: "Design Studio",
      },
    ];

    for (const testUser of testUsers) {
      const existingUser = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      if (!existingUser) {
        const hashedPassword = await UserUtils.hashPassword("user123");
        const user = await prisma.user.create({
          data: {
            ...testUser,
            password: hashedPassword,
            isActive: true,
            isEmailVerified: true,
            timezone: "UTC",
          },
        });
        console.log(`Test user created: ${user.firstName} ${user.lastName} (${user.email})`);
      } else {
        console.log(`Test user ${testUser.email} already exists.`);
      }
    }

    console.log("\n✅ Database seeding completed successfully!");
    console.log("\n📝 Login credentials:");
    console.log("   Admin: admin@example.com / admin123");
    console.log("   User:  john@example.com / user123");
    console.log("   User:  jane@example.com / user123");
    
  } catch (error) {
    console.error("❌ Error during seeding:", error);
  } finally {
    await prisma.$disconnect();
  }
};

// Run the seeder
seedUsers().catch((error) => {
  console.error("Error running seed script:", error);
  process.exit(1);
});
