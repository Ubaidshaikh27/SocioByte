// import {
//   generateUploadButton,
//   generateUploadDropzone,
// } from "@uploadthing/react";

// // Generate UploadThing components without types
// export const UploadButton = generateUploadButton();
// export const UploadDropzone = generateUploadDropzone();

// "use client";
// const {
//   generateUploadButton,
//   generateUploadDropzone,
// } = require("@uploadthing/react");
// const { ourFileRouter } = require("../lib/uploadthing");

// const UploadButton = generateUploadButton(ourFileRouter);
// const UploadDropzone = generateUploadDropzone(ourFileRouter);

// module.exports = {
//   UploadButton,
//   UploadDropzone,
// };

import {
  generateUploadButton,
  generateUploadDropzone,
} from "@uploadthing/react";
import { ourFileRouter } from "../app/api/uploadthing/core"; // Your server-side router

export const UploadButton = generateUploadButton(ourFileRouter);
export const UploadDropzone = generateUploadDropzone(ourFileRouter);
