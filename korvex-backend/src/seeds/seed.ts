import mongoose from "mongoose"
import { Project } from "@/models/project.model";
import dotenv from "dotenv";

dotenv.config();

const USER_ID = "user_001"; // Change this to match your test userId

const projects = [
  {
    title: "Website Redesign",
    description: "Redesign the company landing page with a modern UI and improved UX.",
    userId: USER_ID,
  },
  {
    title: "Mobile App MVP",
    description: "Build the first version of the mobile app with core features: auth, dashboard, and notifications.",
    userId: USER_ID,
  },
  {
    title: "API Integration",
    description: "Integrate third-party payment and shipping APIs into the existing backend.",
    userId: USER_ID,
  },
  {
    title: "Database Migration",
    description: "Migrate legacy MySQL data to MongoDB and validate data integrity.",
    userId: USER_ID,
  },
  {
    title: "Admin Dashboard",
    description: "Build an internal admin panel for managing users, projects, and analytics.",
    userId: USER_ID,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log("✅ Connected to MongoDB");

    // Clear existing projects for this user to avoid duplicates
    await Project.deleteMany({ userId: USER_ID });
    console.log("🗑️  Cleared existing projects for user:", USER_ID);

    // Insert seed data
    const inserted = await Project.insertMany(projects);
    console.log(`🌱 Seeded ${inserted.length} projects:`);
    inserted.forEach((p) => console.log(`   - [${p._id}] ${p.title}`));

  } catch (err) {
    console.error("❌ Seed failed:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

seed();