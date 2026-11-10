import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import connectDB from "../config/db.js";
import { User, Project, Proposal, Contract, Review } from "../models/index.js";

const SEED_EMAIL_PATTERN = /@seed\.freelancehub\.example$/;
const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(Date.now() - days * DAY_MS);
const daysFromNow = (days) => new Date(Date.now() + days * DAY_MS);

const CLIENTS = [
  {
    name: "Nova Labs",
    email: "nova.labs",
    location: "Austin, USA",
    bio: "A small product studio building web tools for startups.",
  },
  {
    name: "GreenLeaf Studio",
    email: "greenleaf.studio",
    location: "Toronto, Canada",
    bio: "A boutique agency working with local food and wellness brands.",
  },
  {
    name: "Brightpath Academy",
    email: "brightpath.academy",
    location: "Chennai, India",
    bio: "An online learning company creating courses for working professionals.",
  },
];

const FREELANCERS = [
  {
    name: "Aarav Mehta",
    email: "aarav.mehta",
    location: "Chennai, India",
    bio: "Full-stack developer focused on React and Node.js applications.",
    skills: ["React", "Node.js", "MongoDB", "JavaScript"],
    hourlyRate: 35,
    experienceLevel: "expert",
    averageRating: 4.9,
    reviewCount: 18,
    portfolio: [
      {
        title: "Inventory management dashboard",
        description: "React and Express dashboard with role-based access.",
        projectUrl: "https://example.com/inventory",
      },
      {
        title: "Online course platform",
        description:
          "Video course marketplace with payments and progress tracking.",
        projectUrl: "https://example.com/courses",
      },
    ],
  },
  {
    name: "Sofia Alvarez",
    email: "sofia.alvarez",
    location: "Madrid, Spain",
    bio: "Product designer who turns messy ideas into clear, usable interfaces.",
    skills: ["Figma", "UI Design", "Prototyping", "Design Systems"],
    hourlyRate: 40,
    experienceLevel: "expert",
    averageRating: 4.8,
    reviewCount: 12,
    portfolio: [
      {
        title: "Banking app redesign",
        description: "End-to-end redesign of a mobile banking experience.",
        projectUrl: "https://example.com/banking",
      },
    ],
  },
  {
    name: "Daniel Okoye",
    email: "daniel.okoye",
    location: "Lagos, Nigeria",
    bio: "Mobile developer shipping cross-platform apps for small businesses.",
    skills: ["React Native", "Flutter", "Firebase", "JavaScript"],
    hourlyRate: 30,
    experienceLevel: "intermediate",
    averageRating: 4.6,
    reviewCount: 9,
  },
  {
    name: "Priya Nair",
    email: "priya.nair",
    location: "Kochi, India",
    bio: "Content writer specialising in SEO articles and website copy.",
    skills: ["SEO Writing", "Copywriting", "Blogging", "Editing"],
    hourlyRate: 18,
    experienceLevel: "intermediate",
    averageRating: 4.7,
    reviewCount: 21,
  },
  {
    name: "Liam Chen",
    email: "liam.chen",
    location: "Singapore",
    bio: "Digital marketer running paid search and social campaigns.",
    skills: ["Google Ads", "SEO", "Social Media", "Analytics"],
    hourlyRate: 25,
    experienceLevel: "intermediate",
    averageRating: 4.4,
    reviewCount: 7,
  },
  {
    name: "Meera Iyer",
    email: "meera.iyer",
    location: "Bengaluru, India",
    bio: "Junior web developer building WordPress and static websites.",
    skills: ["HTML", "CSS", "JavaScript", "WordPress"],
    hourlyRate: 12,
    experienceLevel: "entry",
    averageRating: 0,
    reviewCount: 0,
  },
  {
    name: "Omar Hassan",
    email: "omar.hassan",
    location: "Cairo, Egypt",
    bio: "Detail-oriented data entry and spreadsheet specialist.",
    skills: ["Data Entry", "Excel", "Google Sheets", "Data Cleaning"],
    hourlyRate: 10,
    experienceLevel: "entry",
    averageRating: 4.2,
    reviewCount: 5,
  },
];

// client = index into CLIENTS, posted = days ago
const PROJECTS = [
  {
    client: 0,
    posted: 1,
    title: "Build a React dashboard for sales analytics",
    category: "Web Development",
    requiredSkills: ["React", "JavaScript", "Chart.js"],
    budgetType: "fixed",
    budgetMin: 800,
    budgetMax: 1500,
    experienceLevel: "intermediate",
    deadline: 30,
    description:
      "We need an internal dashboard that shows sales by region and product with filters and charts.",
  },
  {
    client: 0,
    posted: 2,
    title: "Fix and optimise an Express and MongoDB REST API",
    category: "Web Development",
    requiredSkills: ["Node.js", "Express", "MongoDB"],
    budgetType: "hourly",
    budgetMin: 20,
    budgetMax: 35,
    experienceLevel: "expert",
    description:
      "Our API has slow queries and missing indexes. We need someone to profile and fix the worst endpoints.",
  },
  {
    client: 1,
    posted: 3,
    title: "WordPress website for a local bakery",
    category: "Web Development",
    requiredSkills: ["WordPress", "CSS", "PHP"],
    budgetType: "fixed",
    budgetMin: 250,
    budgetMax: 500,
    experienceLevel: "entry",
    deadline: 21,
    description:
      "A simple five-page site with a menu, gallery and contact form for a neighbourhood bakery.",
  },
  {
    client: 2,
    posted: 4,
    title: "Convert mockups into responsive HTML and CSS",
    category: "Web Development",
    requiredSkills: ["HTML", "CSS", "Figma", "Responsive Design"],
    budgetType: "fixed",
    budgetMin: 150,
    budgetMax: 300,
    experienceLevel: "entry",
    description:
      "Turn three finished Figma screens into clean, responsive, accessible HTML and CSS pages.",
  },
  {
    client: 1,
    posted: 2,
    title: "Redesign the onboarding flow for a fitness app",
    category: "UI/UX Design",
    requiredSkills: ["Figma", "UI Design", "Prototyping"],
    budgetType: "fixed",
    budgetMin: 600,
    budgetMax: 1200,
    experienceLevel: "intermediate",
    deadline: 28,
    description:
      "Users drop off during sign-up. We need a clearer onboarding flow with a clickable prototype.",
  },
  {
    client: 0,
    posted: 6,
    title: "Create a design system and component library",
    category: "UI/UX Design",
    requiredSkills: ["Figma", "Design Systems", "UI Design"],
    budgetType: "fixed",
    budgetMin: 1500,
    budgetMax: 3000,
    experienceLevel: "expert",
    description:
      "Build a documented design system with colours, typography and reusable components for our product.",
  },
  {
    client: 0,
    posted: 7,
    title: "Landing page mockups for a SaaS product",
    category: "UI/UX Design",
    requiredSkills: ["Figma", "UI Design", "Web Design"],
    budgetType: "fixed",
    budgetMin: 200,
    budgetMax: 400,
    experienceLevel: "entry",
    description:
      "Design a clean landing page layout for desktop and mobile, with sections we will provide.",
  },
  {
    client: 2,
    posted: 5,
    title: "React Native app for tracking daily habits",
    category: "Mobile App Development",
    requiredSkills: ["React Native", "JavaScript", "Firebase"],
    budgetType: "fixed",
    budgetMin: 1200,
    budgetMax: 2500,
    experienceLevel: "intermediate",
    deadline: 45,
    description:
      "A simple habit tracker with reminders, streaks and cloud sync for iOS and Android.",
  },
  {
    client: 1,
    posted: 9,
    title: "Flutter app for restaurant table booking",
    category: "Mobile App Development",
    requiredSkills: ["Flutter", "Dart", "Firebase"],
    budgetType: "fixed",
    budgetMin: 1500,
    budgetMax: 3000,
    experienceLevel: "expert",
    deadline: 60,
    description:
      "Customers browse restaurants, pick a time slot and book a table. Owners manage availability.",
  },
  {
    client: 2,
    posted: 3,
    title: "Write ten SEO blog articles on personal finance",
    category: "Content Writing",
    requiredSkills: ["SEO Writing", "Blogging", "Copywriting"],
    budgetType: "fixed",
    budgetMin: 200,
    budgetMax: 400,
    experienceLevel: "intermediate",
    description:
      "Ten articles of about 1200 words each, researched, original and optimised for given keywords.",
  },
  {
    client: 1,
    posted: 8,
    title: "Product descriptions for an online store",
    category: "Content Writing",
    requiredSkills: ["Copywriting", "E-commerce", "Editing"],
    budgetType: "hourly",
    budgetMin: 10,
    budgetMax: 18,
    experienceLevel: "entry",
    description:
      "Write friendly, accurate descriptions for about eighty home and garden products.",
  },
  {
    client: 2,
    posted: 4,
    title: "Run a Google Ads campaign for a new course",
    category: "Digital Marketing",
    requiredSkills: ["Google Ads", "SEO", "Analytics"],
    budgetType: "fixed",
    budgetMin: 400,
    budgetMax: 800,
    experienceLevel: "intermediate",
    description:
      "Set up, launch and optimise a search campaign to drive sign-ups for our upcoming online course.",
  },
  {
    client: 0,
    posted: 10,
    title: "Social media content calendar and management",
    category: "Digital Marketing",
    requiredSkills: ["Social Media", "Content Planning", "Canva"],
    budgetType: "hourly",
    budgetMin: 15,
    budgetMax: 25,
    experienceLevel: "entry",
    description:
      "Plan and schedule a month of posts across Instagram and LinkedIn, then report on engagement.",
  },
  {
    client: 1,
    posted: 1,
    title: "Enter product data into a spreadsheet",
    category: "Data Entry",
    requiredSkills: ["Data Entry", "Excel", "Google Sheets"],
    budgetType: "fixed",
    budgetMin: 50,
    budgetMax: 120,
    experienceLevel: "entry",
    description:
      "Copy details for about 300 products from PDF catalogues into a structured spreadsheet.",
  },
  {
    client: 2,
    posted: 6,
    title: "Clean and standardise a customer contact database",
    category: "Data Entry",
    requiredSkills: ["Excel", "Data Cleaning", "Data Entry"],
    budgetType: "hourly",
    budgetMin: 8,
    budgetMax: 14,
    experienceLevel: "entry",
    description:
      "Remove duplicates, fix formatting and standardise phone numbers and addresses in a large file.",
  },
];

async function clearSampleData() {
  const sampleUsers = await User.find({ email: SEED_EMAIL_PATTERN }).select(
    "_id",
  );
  const userIds = sampleUsers.map((user) => user._id);
  if (userIds.length === 0) return;

  const sampleProjects = await Project.find({
    client: { $in: userIds },
  }).select("_id");
  const projectIds = sampleProjects.map((project) => project._id);

  await Promise.all([
    Proposal.deleteMany({
      $or: [{ project: { $in: projectIds } }, { freelancer: { $in: userIds } }],
    }),
    Contract.deleteMany({
      $or: [{ project: { $in: projectIds } }, { freelancer: { $in: userIds } }],
    }),
    Review.deleteMany({
      $or: [{ project: { $in: projectIds } }, { freelancer: { $in: userIds } }],
    }),
  ]);
  await Project.deleteMany({ _id: { $in: projectIds } });
  await User.deleteMany({ _id: { $in: userIds } });
  console.log(
    `Removed ${userIds.length} sample users and ${projectIds.length} sample projects`,
  );
}

async function insertSampleData() {
  // Random password nobody knows: sample accounts can never be logged into
  const passwordHash = await bcrypt.hash(
    crypto.randomBytes(32).toString("hex"),
    10,
  );
  const withAccount = (person, role) => ({
    ...person,
    email: `${person.email}@seed.freelancehub.example`,
    bio: `${person.bio} [Sample profile]`,
    passwordHash,
    role,
  });

  const clients = await User.create(
    CLIENTS.map((client) => withAccount(client, "client")),
  );
  await User.create(
    FREELANCERS.map((freelancer) => withAccount(freelancer, "freelancer")),
  );

  await Project.create(
    PROJECTS.map(({ client, posted, deadline, description, ...project }) => ({
      ...project,
      description: `${description} [Sample project]`,
      client: clients[client]._id,
      createdAt: daysAgo(posted),
      ...(deadline && { deadline: daysFromNow(deadline) }),
    })),
  );

  console.log(
    `Created ${CLIENTS.length} sample clients, ${FREELANCERS.length} sample freelancers and ${PROJECTS.length} sample projects`,
  );
}

async function main() {
  if (env.isProduction) {
    console.error("Refusing to seed sample data when NODE_ENV=production.");
    process.exit(1);
  }

  try {
    await connectDB();
    await clearSampleData();
    if (!process.argv.includes("--clear")) await insertSampleData();
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await main();
