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
    status: "active",
    tags: ["web", "design"],
    problemStatement: "The current website lacks a modern design and has poor user experience.",
    solution: "Redesign the website with a clean, modern UI and improve the user journey.",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    teamMembers: ["user_001", "user_003"],
    repositoryLink: "https://github.com/korvex/website-redesign",
    liveDemoLink: "https://korvex.github.io/website-redesign",
  },
  {
    title: "Mobile App MVP",
    description: "Build the first version of the mobile app with core features: auth, dashboard, and notifications.",
    userId: USER_ID,
    status: "active",
    tags: ["mobile", "app"],
    problemStatement: "The company needs a mobile app to engage users and provide a better experience.",
    solution: "Develop a cross-platform mobile app with a modern UI and seamless user experience.",
    technologies: ["React Native", "TypeScript"],
    teamMembers: ["user_001", "user_002"],
    repositoryLink: "https://github.com/korvex/mobile-app-mvp",
    liveDemoLink: "https://korvex.github.io/mobile-app-mvp",

  },
  {
    title: "API Integration",
    description: "Integrate third-party payment and shipping APIs into the existing backend.",
    userId: USER_ID,
    status: "active",
    tags: ["api", "integration"],
    problemStatement: "The existing backend lacks integration with third-party payment and shipping services.",
    solution: "Implement seamless integration with reliable payment and shipping APIs to enhance functionality.",
    technologies: ["Node.js", "Express", "Stripe", "FedEx"],
    teamMembers: ["user_001", "user_004"],
    repositoryLink: "https://github.com/korvex/api-integration",
    liveDemoLink: "https://korvex.github.io/api-integration",

  },
  {
    title: "Chat application",
    description: "Develop a real-time chat application for user-to-user communication.",
    userId: USER_ID2,
    status: "active",
    tags: ["chat", "real-time"],
    problemStatement: "The company needs a real-time chat application for user-to-user communication.",
    solution: "Develop a scalable real-time chat application with a modern UI and seamless user experience.",
    technologies: ["WebSocket", "Node.js", "Express"],
    teamMembers: ["user_002", "user_005"],
    repositoryLink: "https://github.com/korvex/chat-application",
    liveDemoLink: "https://korvex.github.io/chat-application",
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