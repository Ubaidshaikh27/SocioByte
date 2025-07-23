// BEST PRACTICES

const { PrismaClient } = require("@prisma/client");

//global is like a global shelf — anything you put here is available everywhere in your app.
const globalForPrisma = global;

//"If there's already a prisma client saved globally, use it. If not, create a new one."
const prisma = globalForPrisma.prisma || new PrismaClient();

//➡️ If you're in development mode, this line saves the prisma client to the global shelf so that next time, your app reuses it instead of creating a new one.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

module.exports = { prisma };

//This file is about creating one single connection to your database using Prisma
// — and reusing it throughout your app.
// This is especially useful in development to avoid creating multiple
//  database connections every time a file reloads (which Next.js does
// a lot in dev mode).
//
