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

export async function getDbUserId() {
  const { userId: clerkId } = await auth();

  if (!clerkId) throw new Error("Unauthorized");

  const user = await getUserByClerkId(clerkId); //< --- this give us a unique user

  if (!user) throw new Error("User not found");

  return user.id;
}

// prettier-ignore
export async function getRandomUsers() {
  try {
    const userId = await getDbUserId();



    //get 3 random users, exclude ourselvers and users that we already followed
    const randomUsers = await prisma.user.findMany({                     //→ fetches multiple users from the database.
      where: {                                                           //where: { AND: [...] } → applies multiple filters at the same time.
        AND: [                                                           // Exclude the current user themselves. // not find themselves
          { NOT: { id: userId } },                                                        
          {
            NOT: {                                                       //NOT find the follower
              followers: {                                                                          
                
                some: {                                                 //some means: Does this user have at least one follower (or related item) that matches this rule?"
                  
                  followerId: userId,
                },
              },
            },
          },
        ],
      },
      select:{                                                      // once we find them take all these  properties
        id:true,
        name: true,
        username: true,
        image: true,
        _count:{
          select:{
            followers:true,

          }
        }
      }, take: 3  // and take on 3 users
    });

    return randomUsers;
  } catch (error) {
    console.log("Error in generating random users", error);
    return [];
    
  }
}
