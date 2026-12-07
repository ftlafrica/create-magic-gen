import { ConvexReactClient } from "convex/react";

const deploymentUrl = import.meta.env.VITE_CONVEX_URL;

if (!deploymentUrl) {
  throw new Error("VITE_CONVEX_URL is not configured.");
}

export const convex = new ConvexReactClient(deploymentUrl);