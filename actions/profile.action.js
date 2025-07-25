"use server";

import { auth } from "@clerk/nextjs/server";

// Used to revalidate (refresh) a cached path in Next.js after data changes
import { revalidatePath } from "next/cache";
import { getDbUserId } from "./user.action";
import { prisma } from "@/lib/prisma";

// 🔍 Fetch a user's public profile information using their username
export async function getProfileByUsername(username) {
  try {
    const user = await prisma.user.findUnique({
      // Look for a user with the matching username
      where: { username: username }, // Match on the 'username' field
      select: {
        // Select only specific fields to return
        id: true,
        name: true,
        username: true,
        bio: true,
        image: true,
        location: true,
        website: true,
        createdAt: true,
        _count: {
          // Count related data (followers, etc.)
          select: {
            followers: true,
            following: true,
            posts: true,
          },
        },
      },
    });

    return user; // Return user object if found
  } catch (error) {
    console.error("Error fetching profile:", error); // Log error
    throw new Error("Failed to fetch profile"); // Throw a new error
  }
}

//  Get all posts created by a specific user
export async function getUserPosts(userId) {
  try {
    const posts = await prisma.post.findMany({
      // Find all posts by a given userId
      where: { authorId: userId }, // Filter where post author matches userId
      include: {
        author: {
          // Include basic info about the author
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
        comments: {
          // Include all comments on the post
          include: {
            author: {
              // Include commenter details
              select: {
                id: true,
                name: true,
                username: true,
                image: true,
              },
            },
          },
          orderBy: { createdAt: "asc" }, // Sort comments oldest first
        },
        likes: {
          select: { userId: true }, // Include who liked the post (user IDs only)
        },
        _count: {
          // Count likes and comments
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: { createdAt: "desc" }, // Sort posts newest first
    });

    return posts; // Return array of posts
  } catch (error) {
    console.error("Error fetching user posts:", error); // Log the error
    throw new Error("Failed to fetch user posts"); // Rethrow custom error
  }
}

//  Get all posts that a user has liked
export async function getUserLikedPosts(userId) {
  try {
    const likedPosts = await prisma.post.findMany({
      // Find posts where this user liked them
      where: {
        likes: {
          some: { userId }, // Filter posts where any like matches userId
        },
      },
      include: {
        author: {
          // Include author of each liked post
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
        comments: {
          // Include comments with commenter info
          include: {
            author: {
              select: {
                id: true,
                name: true,
                username: true,
                image: true,
              },
            },
          },
          orderBy: { createdAt: "asc" }, // Sort comments oldest first
        },
        likes: {
          select: { userId: true }, // Include userIds of people who liked this post
        },
        _count: {
          select: {
            likes: true, // Count likes
            comments: true, // Count comments
          },
        },
      },
      orderBy: { createdAt: "desc" }, // Sort liked posts newest first
    });

    return likedPosts; // Return array of liked posts
  } catch (error) {
    console.error("Error fetching liked posts:", error); // Log error
    throw new Error("Failed to fetch liked posts"); // Rethrow error
  }
}

//  Update the current user's profile using form data from the frontend
export async function updateProfile(formData) {
  try {
    const { userId: clerkId } = await auth(); // Get the logged-in user's Clerk ID
    if (!clerkId) throw new Error("Unauthorized"); // If no user is logged in, throw error

    // Extract fields from the form data
    const name = formData.get("name");
    const bio = formData.get("bio");
    const location = formData.get("location");
    const website = formData.get("website");

    // Update the user's info in the database using Clerk ID as lookup key
    const user = await prisma.user.update({
      where: { clerkId }, // Update where clerkId matches
      data: { name, bio, location, website }, // Set new profile values
    });

    revalidatePath("/profile"); // Revalidate (refresh) profile page cache
    return { success: true, user }; // Return success and updated user data
  } catch (error) {
    console.error("Error updating profile:", error); // Log error
    return { success: false, error: "Failed to update profile" }; // Return failure
  }
}

//  Check if the current user is following another user
export async function isFollowing(userId) {
  try {
    const currentUserId = await getDbUserId(); // Get current user's DB ID
    if (!currentUserId) return false; // If not logged in or not found, return false

    // Look for a "follows" relationship between current user and target user
    const follow = await prisma.follows.findUnique({
      where: {
        followerId_followingId: {
          // Composite primary key
          followerId: currentUserId, // The one who is following
          followingId: userId, // The one being followed
        },
      },
    });

    //The !! in JavaScript is used to convert any value to a boolean (true or false).

    return !!follow; // Convert follow object to true/false
  } catch (error) {
    console.error("Error checking follow status:", error); // Log error
    return false; // Return false if anything goes wrong
  }
}
