"use client";

import { UploadDropzone } from "@/lib/uploadthing";
import { XIcon } from "lucide-react";

function ImageUpload({ endpoint, onChange, value }) {
  if (value) {
    return (
      <div className="relative size-40">
        <div className="overflow-hidden rounded-lg max-h-[300px] flex justify-center">
          <img
            src={value}
            alt="Upload"
            className="rounded-md size-40 object-cover"
          />
        </div>

        <button
          onClick={() => onChange("")}
          //   className="absolute top-0 right-0 p-1 bg-red-500 rounded-full shadow-sm"
          className="absolute top-2 right-2 p-1 bg-red-500 rounded-full shadow-sm hover:bg-red-600 transition-all"
          type="button"
        >
          <XIcon className="h-4 w-4 text-white" />
        </button>
      </div>
    );
  }
  return (
    <div className="max-w-[300px] mx-auto">
      {/* <UploadDropzone
        endpoint={endpoint}
        onClientUploadComplete={(res) => {
          onChange(res?.[0].url);
        }}
        onUploadError={(error) => {
          console.log(error);
        }}
      /> */}

      <UploadDropzone
        endpoint={endpoint}
        onClientUploadComplete={(res) => {
          onChange(res?.[0].url);
        }}
        onUploadError={(error) => {
          console.error("Upload error:", error);
          alert(`Upload failed: ${error.message}`);
        }}
        appearance={{
          container:
            "border-0 border-dashed border-gray-300 rounded-lg p-6 ut-ready:border-blue-500 ut-uploading:border-blue-300",
          button:
            "ut-ready:bg-blue-600 ut-uploading:bg-blue-300 bg-blue-500 text-white px-4 py-2 rounded-md transition-all duration-200",
          label: "text-blue-500 hover:text-blue-600 text-sm font-medium",
          allowedContent: "text-gray-500 text-xs",
          uploadIcon: "text-blue-500",
        }}
        config={{
          mode: "auto",
        }}
      />
    </div>
  );
}

export default ImageUpload;
