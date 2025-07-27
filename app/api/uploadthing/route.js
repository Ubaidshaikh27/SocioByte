// import { createRouteHandler } from "uploadthing/next";

// import { ourFileRouter } from "./core";

// export const { GET, POST } = createRouteHandler({
//   router: ourFileRouter,
// });

const { createRouteHandler } = require("uploadthing/next");
const { ourFileRouter } = require("../../../lib/uploadthing");

const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});

module.exports = { GET, POST };
