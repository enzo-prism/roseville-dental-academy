import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/lp/infection-control",
        destination: "/lp/infection-control-office-compliance",
        permanent: false,
      },
      {
        source: "/lp",
        destination: "/dental-assisting-program",
        permanent: false,
      },
      {
        source: "/thank-you",
        destination: "/",
        permanent: false,
      },
      {
        source: "/courses",
        destination: "/",
        permanent: false,
      },
      {
        source: "/schedule",
        destination: "/",
        permanent: false,
      },
      {
        source: "/class-dates",
        destination: "/",
        permanent: false,
      },
      {
        source: "/dental-assisting",
        destination: "/dental-assisting-program",
        permanent: false,
      },
      {
        source: "/bls",
        destination: "/bls-cpr-1",
        permanent: false,
      },
      {
        source: "/de",
        destination: "/dental-assisting-program",
        permanent: false,
      },
      {
        source: "/n95-fit-test",
        destination: "/",
        permanent: false,
      },
    ];
  },
  async headers() {
    const headers = [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "Referrer-Policy", value: "no-referrer" },
    ];
    return ["/student-jobs/:path*", "/api/student-jobs/:path*", "/enrollment-pilot/:path*", "/api/enrollment/:path*", "/enroll/:path*", "/api/student-enrollment/:path*"].map(
      (source) => ({ source, headers }),
    );
  },
  outputFileTracingIncludes: {
    "/\\[\\[\\.\\.\\.slug\\]\\]": ["./snapshot/live/html/**/*.html"],
  },
};

export default nextConfig;
