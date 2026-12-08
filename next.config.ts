import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // typedRoutes moved out of experimental in Next 16
  typedRoutes: false,
  // the floating dev badge sits on top of the mobile nav in screenshots
  devIndicators: false,
};

export default nextConfig;
