/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  // Ensure email template HTML files are included in the serverless bundle
  outputFileTracingIncludes: {
    "/**/*": ["./src/lib/email-templates/**/*.html"],
  },
};

export default nextConfig;
