// import { createRouteHandler } from "uploadthing/next";

// import { ourFileRouter } from "./core";

// export const { GET, POST } = createRouteHandler({
//   router: ourFileRouter,
// });
//----------------------------------------------------------------

// const { createRouteHandler } = require("uploadthing/next");
// const { ourFileRouter } = require("../../../lib/uploadthing");

// const { GET, POST } = createRouteHandler({
//   router: ourFileRouter,
// });

// module.exports = { GET, POST };

import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "@/app/api/uploadthing/core";

// Named exports for Next.js App Router
export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});
