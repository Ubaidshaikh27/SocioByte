"use server";

import { prisma } from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function syncUser() {
  try {
    const { userId } = await auth();
    // console.log(`USER ID IS      ${userId}`);

    const user = await currentUser();
    // console.log(`USER --> IS     `, user);

    if (!userId || !user) return console.log("No user found");
    const existingUser = await prisma.user.findUnique({
      where: {
        clerkId: userId,
      },
    });

    if (existingUser) return existingUser;

    const dbUser = await prisma.user.create({
      data: {
        clerkId: userId,
        name: `${user.firstName || ""} ${user.lastName || ""}`,
        username:
          user.username ?? user.emailAddresses[0].emailAddress.split("@")[0],
        email: user.emailAddresses[0].emailAddress,
        image: user.imageUrl,
      },
    });
    // console.log(`Database User created ------>      ${dbUser}`);

    return dbUser;
  } catch (error) {
    console.log("Error in syncuser", error);
  }
}

export async function getUserByClerkId(clerkId) {
  return prisma.user.findUnique({
    //find a unique user with clerkid, include the the count of (followers, folowing, post <- these are selected)
    where: {
      clerkId,
    },
    include: {
      _count: {
        select: {
          followers: true,
          following: true,
          posts: true,
        },
      },
    },
  });
}
