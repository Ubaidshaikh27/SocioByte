"use client"; // This directive makes the component a Client Component in Next.js

// Import server actions to fetch/update profile and toggle follow state
import {
  getProfileByUsername,
  getUserPosts,
  updateProfile,
} from "@/actions/profile.action";
import { toggleFollow } from "@/actions/user.action";

// Import UI components
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PostCard from "@/components/ui/PostCard";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

// Clerk hooks for user auth
import { SignInButton, useUser } from "@clerk/nextjs";

// Utility to format date
import { format } from "date-fns";

// Icons
import {
  CalendarIcon,
  EditIcon,
  FileTextIcon,
  HeartIcon,
  LinkIcon,
  MapPinIcon,
} from "lucide-react";

// React and toast hook
import { useState } from "react";
import toast from "react-hot-toast";

// Main client component that receives props from server component
function ProfilePageClient({
  isFollowing: initialIsFollowing,
  likedPosts,
  posts,
  user,
}) {
  const { user: currentUser } = useUser(); // Get current logged-in user
  const [showEditDialog, setShowEditDialog] = useState(false); // Toggle for edit profile dialog
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing); // Follow state
  const [isUpdatingFollow, setIsUpdatingFollow] = useState(false); // Track follow action loading state

  // Form state for profile editing
  const [editForm, setEditForm] = useState({
    name: user.name || "",
    bio: user.bio || "",
    location: user.location || "",
    website: user.website || "",
  });

  const handleEditSubmit = async () => {
    // Submit profile update form

    // Creates a new FormData object — this is used to send key-value pairs (like a mini-database) to the server, especially for form
    const formData = new FormData();
    // Append form values
    Object.entries(editForm).forEach(([key, value]) => {
      // Takes all the fields from editForm (which holds { name, bio, location, website }) and appends each field to formData.
      formData.append(key, value); //Example: "name" => "John Doe" becomes formData.append("name", "John Doe")
    });

    const result = await updateProfile(formData); // Call action Sends the filled form data to the backend via the updateProfile server action.

    if (result.success) {
      // Checks if the profile update was successful.
      setShowEditDialog(false); // Closes the edit profile dialog/modal by setting showEditDialog to false.

      toast.success("Profile updated successfully"); /// Shows a toast notification to inform the user that the update was successful.
    }
  };

  // Handle follow/unfollow logic
  const handleFollow = async () => {
    if (!currentUser) return; // Check if user is not logged in — it exits early and does nothing.

    try {
      setIsUpdatingFollow(true);
      await toggleFollow(user.id); // Toggle follow on backend ; Sends request to the backend to follow or unfollow the user with user.id.

      setIsFollowing(!isFollowing); // Toggle follow; UI Update UI state — flips the isFollowing value so the button changes from "Follow" to "Unfollow" (or vice versa).
    } catch (error) {
      toast.error("Failed to update follow status");
    } finally {
      setIsUpdatingFollow(false); // Reset loading
    }
  };

  // Check if current user is viewing their own profile
  const isOwnProfile =
    currentUser?.username === user.username || //Checks if the logged-in user's username matches the profile's username.
    currentUser?.emailAddresses[0].emailAddress.split("@")[0] === user.username; //OR  If not matched by username, it checks if the prefix of the user's email (before the @) matches the profile's username.

  //This formats the user's account creation date into a readable string like "July 2025".
  const formattedDate = format(new Date(user.createdAt), "MMMM yyyy"); // Format join date
  return (
    <div className="max-w-3xl mx-auto">
      {" "}
      {/* Container */}
      <div className="grid grid-cols-1 gap-6">
        {" "}
        {/* Layout */}
        <div className="w-full max-w-lg mx-auto">
          {" "}
          {/* Centered card */}
          <Card className="bg-card">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                {/* Avatar */}
                <Avatar className="w-24 h-24">
                  <AvatarImage src={user.image ?? "/avatar.png"} />
                </Avatar>
                {/* Name and Username */}
                <h1 className="mt-4 text-2xl font-bold">
                  {user.name ?? user.username}
                </h1>
                <p className="text-muted-foreground">@{user.username}</p>
                {/* Bio */}
                <p className="mt-2 text-sm">{user.bio}</p>

                {/* Stats section */}
                <div className="w-full mt-6">
                  <div className="flex justify-between mb-4">
                    {/* Following */}
                    <div>
                      <div className="font-semibold">
                        {user._count.following.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Following
                      </div>
                    </div>
                    <Separator orientation="vertical" />
                    {/* Followers */}
                    <div>
                      <div className="font-semibold">
                        {user._count.followers.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Followers
                      </div>
                    </div>
                    <Separator orientation="vertical" />
                    {/* Posts */}
                    <div>
                      <div className="font-semibold">
                        {user._count.posts.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Posts</div>
                    </div>
                  </div>
                </div>

                {/* Follow/Edit button */}
                {/* If not logged in, else show SignIn button */}
                {!currentUser ? (
                  <SignInButton mode="modal">
                    <Button className="w-full mt-4">Follow</Button>
                  </SignInButton>
                ) : isOwnProfile ? (
                  <Button
                    className="w-full mt-4"
                    onClick={() => setShowEditDialog(true)}
                  >
                    <EditIcon className="size-4 mr-2" />
                    Edit Profile
                  </Button>
                ) : (
                  <Button
                    className="w-full mt-4"
                    onClick={handleFollow}
                    disabled={isUpdatingFollow}
                    variant={isFollowing ? "outline" : "default"}
                  >
                    {/* If it's someone else's profile, show Follow/Unfollow */}
                    {isFollowing ? "Unfollow" : "Follow"}
                  </Button>
                )}

                {/* Location, Website, Joined Date */}
                <div className="w-full mt-6 space-y-2 text-sm">
                  {user.location && (
                    <div className="flex items-center text-muted-foreground">
                      <MapPinIcon className="size-4 mr-2" />
                      {user.location}
                    </div>
                  )}
                  {user.website && (
                    <div className="flex items-center text-muted-foreground">
                      <LinkIcon className="size-4 mr-2" />
                      <a
                        href={
                          user.website.startsWith("http")
                            ? user.website
                            : `https://${user.website}`
                        }
                        className="hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {user.website}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center text-muted-foreground">
                    <CalendarIcon className="size-4 mr-2" />
                    Joined {formattedDate}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Tabs for posts and likes */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
            {/* Posts Tab */}
            <TabsTrigger value="posts" className="...">
              <FileTextIcon className="size-4" />
              Posts
            </TabsTrigger>
            {/* Likes Tab */}
            <TabsTrigger value="likes" className="...">
              <HeartIcon className="size-4" />
              Likes
            </TabsTrigger>
          </TabsList>

          {/* Posts content */}
          <TabsContent value="posts" className="mt-6">
            {/* Content shown in "Posts" tab */}
            <div className="space-y-6">
              {posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard key={post.id} post={post} dbUserId={user.id} />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No posts yet
                </div>
              )}
            </div>
          </TabsContent>

          {/* Likes content */}
          <TabsContent value="likes" className="mt-6">
            <div className="space-y-6">
              {likedPosts.length > 0 ? (
                likedPosts.map((post) => (
                  <PostCard key={post.id} post={post} dbUserId={user.id} />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No liked posts to show
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
        {/* Edit Profile Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {/* Name Input */}
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  name="name"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  placeholder="Your name"
                />
              </div>
              {/* Bio Input */}
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea
                  name="bio"
                  value={editForm.bio}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bio: e.target.value })
                  }
                  className="min-h-[100px]"
                  placeholder="Tell us about yourself"
                />
              </div>
              {/* Location Input */}
              <div className="space-y-2">
                <Label>Location</Label>
                <Input
                  name="location"
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm({ ...editForm, location: e.target.value })
                  }
                  placeholder="Where are you based?"
                />
              </div>
              {/* Website Input */}
              <div className="space-y-2">
                <Label>Website</Label>
                <Input
                  name="website"
                  value={editForm.website}
                  onChange={(e) =>
                    setEditForm({ ...editForm, website: e.target.value })
                  }
                  placeholder="Your personal website"
                />
              </div>
            </div>
            {/* Dialog Buttons */}
            <div className="flex justify-end gap-3">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleEditSubmit}>Save Changes</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default ProfilePageClient;
