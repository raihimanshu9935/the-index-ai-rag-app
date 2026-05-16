import { db } from "@repo/db";
import { users, indexes } from "@repo/db/schemas";
import { eq } from "drizzle-orm";

export const DEMO_USER_EMAIL = "demo@example.com";

export const seedDatabase = async () => {
  try {
    let demoUser = await db
      .select()
      .from(users)
      .where(eq(users.email, DEMO_USER_EMAIL));

    let userId = "";

    if (!demoUser[0]) {
      console.log(`[Seed] Creating demo user: ${DEMO_USER_EMAIL}`);
      const newUser = await db
        .insert(users)
        .values({
          firstName: "Demo",
          lastName: "User",
          email: DEMO_USER_EMAIL,
          password: "demopassword123", // In a real app this would be hashed
        })
        .returning();
      userId = newUser[0]!.id;
    } else {
      userId = demoUser[0].id;
    }

    const userIndexes = await db
      .select()
      .from(indexes)
      .where(eq(indexes.userId, userId));

    if (userIndexes.length === 0) {
      console.log(`[Seed] Creating default index for demo user.`);
      await db.insert(indexes).values({
        title: "Default Knowledge Base",
        description: "Automatically created demo index.",
        coverImageUrl: "https://example.com/cover.jpg",
        userId: userId,
      });
    }

    console.log("[Seed] Database seed check complete.");
  } catch (error) {
    console.error("[Seed] Failed to seed database:", error);
  }
};
