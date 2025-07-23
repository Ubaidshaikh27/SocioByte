"use server";

import { prisma } from "@/lib/prisma";
import { getDbUserId } from "./user.action";
import { revalidatePath } from "next/cache";

async function createPost(content, image) {
  try {
    const userId = await getDbUserId(); //<--- this gonna give us userid

    const post = await prisma.post.create({
      data: {
        content,
        image,
        authorId: userId,
      },
    });

    revalidatePath("/"); // its syaing -> Hey, Next.js! The homepage ("/") might be old — please  (update it) the next time someone visits.”

    return { success: true, post };
  } catch (error) {
    console.error("Failed to create the post: ", error);
    return { success: false, error: "Failed to create the post" };
  }
}

export default createPost;
