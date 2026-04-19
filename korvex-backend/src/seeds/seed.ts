import mongoose from "mongoose"
import { Project } from "@/models/project.model";
import dotenv from "dotenv";
import { connectDB } from "@/config/db";

dotenv.config();

const USER_ID = "user_001"; // Change this to match your test userId
const USER_ID2 = "user_002"; // Change this to match your test userId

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
    title: "Chat application",
    description: "Develop a real-time chat application for user-to-user communication.",
    userId: USER_ID2,
  }
];

async function seed() {
  try {
    await connectDB()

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