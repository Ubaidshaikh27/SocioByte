"use server";

import { prisma } from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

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

  if (!clerkId) return null;

  const user = await getUserByClerkId(clerkId); //< --- this give us a unique user

  if (!user) throw new Error("User not found");

  return user.id;
}

// prettier-ignore
export async function getRandomUsers() {
  try {
    const userId = await getDbUserId();

    if(!userId) return []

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

export async function toggleFollow(targetUserId) {
  try {
    const userId = await getDbUserId();
    if (userId) return;

    //Suppose someone clicks the "Follow" button on another user's profile. Before letting them follow,
    //  you need to check if they’re already following that person, right?

    //You’re asking the database: “Is there already a follow record for this pair of users?”
    if (userId === targetUserId) throw new Error("You cannot follow yourself");

    /*

      followerId → The person who wants to follow (let’s say you).

      followingId → The person they want to follow (someone else).

      The ( followerId_followingId ) part refers to a composite key( which we made in schema ), 
      which is a unique combination of two values — meaning, 
      each pair of follower-following should only appear once in the table.
     
      */
    const existingFollow = await prisma.follows.findUnique({
      where: {
        followerId_followingId: {
          followerId: userId,
          followingId: targetUserId,
        },
      },
    });

    if (existingFollow) {
      //unfollow
      await prisma.follows.delete({
        where: {
          followerId_followingId: {
            followerId: userId,
            followingId: targetUserId,
          },
        },
      });
    } else {
      //follow           <---- Concept: Transaction  = All or Nothing ----->

      await prisma.$transaction([
        //Create a new "follow" record — meaning one user (userId ) is now following another user(targetUserId).

        prisma.follows.create({
          data: {
            followerId: userId,
            followingId: targetUserId,
          },
        }),

        prisma.notification.create({
          //This creates a notification for the followed user. Hey, someone (userId) just followed you (targetUserId)!
          data: {
            type: "FOLLOW",
            userId: targetUserId, //user being followed
            creatorId: userId, //user following
          },
        }),
      ]);
      //If either one fails (like a duplicate follow or DB error), both are cancelled.
    }

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.log("Error in toggleFollow", error);
    return { success: false, error: "Error togggle follow" };
  }
}

/* TRANSACTION
Imagine you're booking a cab, and you:

Pay the driver,

Update your wallet balance, and

Send a confirmation to your phone.

These 3 things must all succeed together. If any one fails, you want the whole process to be cancelled.

That’s a transaction:

A safe way to group multiple database actions together, so they either all succeed or none happen.
*/
