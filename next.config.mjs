/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['10.16.2.156'],

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;