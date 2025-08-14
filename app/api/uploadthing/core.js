// import { createUploadthing } from "uploadthing/next";
// import { auth } from "@clerk/nextjs/server";

// const f = createUploadthing();

// export const ourFileRouter = {
//   // Define routes for different upload types
//   postImage: f({
//     image: {
//       maxFileSize: "4MB",
//       maxFileCount: 1,
//     },
//   })
//     .middleware(async () => {
//       // This code runs on your server before upload
//       const { userId } = await auth();

//       // If not authenticated, throw an error
//       if (!userId) throw new Error("Unauthorized");

//       // Returned object is passed as `metadata` to onUploadComplete
//       return { userId };
//     })
//     .onUploadComplete(async ({ metadata, file }) => {
//       try {
//         // This code runs after successful upload
//         return { fileUrl: file.ufsUrl };
//       } catch (error) {
//         console.error("Error in onUploadComplete:", error);
//         throw error;
//       }
//     }),
// };

// // Remove this in JS: `satisfies FileRouter` and `export type` — not needed in JavaScript

// const { createUploadthing } = require("uploadthing/next");
// const { auth } = require("@clerk/nextjs/server");

// const f = createUploadthing();

// const ourFileRouter = {
//   postImage: f({
//     image: {
//       maxFileSize: "4MB",
//       maxFileCount: 1,
//     },
//   })
//     .middleware(async () => {
//       const { userId } = await auth();

//       if (!userId) {
//         throw new Error("Unauthorized");
//       }

//       return { userId };
//     })
//     .onUploadComplete(async ({ metadata, file }) => {
//       try {
//         console.log("Upload complete for userId:", metadata.userId);
//         console.log("File URL:", file.url);
//         return { fileUrl: file.url };
//       } catch (error) {
//         console.error("Upload completion error:", error);
//         throw error;
//       }
//     }),
// };

// module.exports = { ourFileRouter };

import { createUploadthing } from "uploadthing/next";
import { getAuth } from "@clerk/nextjs/server"; // Changed import

const f = createUploadthing();

export const ourFileRouter = {
  postImage: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async ({ req }) => {
      // Added req parameter
      const { userId } = getAuth(req); // Now server-side only
      if (!userId) throw new Error("Unauthorized");
      return { userId };
    })
    .onUploadComplete(({ file }) => {
      return { fileUrl: file.url };
    }),
};
