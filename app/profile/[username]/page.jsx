import {
  getProfileByUsername,
  getUserLikedPosts,
  getUserPosts,
  isFollowing,
} from "@/actions/profile.action";

// Import Next.js's notFound() to show a 404 page if needed
import { notFound } from "next/navigation";

import ProfilePageClient from "./ProfilePageClient";

// This function generates metadata (like title & description) for SEO based on the user's profile
export async function generateMetadata({ params }) {
  const user = await getProfileByUsername(params.username); // Get the user profile by their username

  // If user not found, don't return any metadata
  if (!user) return;

  // Return title and description for the page
  return {
    title: `${user.name ?? user.username}`, // Use name if available, otherwise use username
    description: user.bio || `Check out ${user.username}'s profile.`, // Use bio or fallback text
  };
}

// This is a server-side component that prepares data to render the profile page
async function ProfilePageServer({ params }) {
  const user = await getProfileByUsername(params.username); // Fetch the user's profile using the username from the URL

  if (!user) notFound(); // If no user found, show the 404 not found page

  // Fetch user's posts, liked posts, and check if current user is following them — all at the same time
  const [posts, likedPosts, isCurrentUserFollowing] = await Promise.all([
    // promise.all  runs all the async functions inside the array at the same time (instead of one by one).
    getUserPosts(user.id),
    getUserLikedPosts(user.id),
    isFollowing(user.id),
  ]);

  // Return the client-side profile component with all the data
  return (
    <ProfilePageClient
      user={user} // Pass user data
      posts={posts} // Pass user's own posts
      likedPosts={likedPosts} // Pass posts the user has liked
      isFollowing={isCurrentUserFollowing} // Pass follow status (true/false)
    />
  );
}

// Export the server component as default so Next.js can use it for the profile route
export default ProfilePageServer;
