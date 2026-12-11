import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    agentRules: false,
    experimental: {
        agentUpgrade: false,
        globalNotFound: true,
    },
    output: process.env.NODE_ENV === "production" ? "export" : undefined,
    trailingSlash: true,
    images: {
        unoptimized: true,
    },
    turbopack: {
        resolveAlias: {
            "../build/polyfills/polyfill-module": "./src/lib/empty.ts",
        },
    },
};

export default nextConfig;
