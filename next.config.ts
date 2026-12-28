import type { NextConfig } from "next";

// 관리자가 올린 사진은 Supabase에 있다. 그 주소의 photos 버킷만 next/image가 불러오도록 허락한다.
// 사진이 "hostname is not configured" 오류로 안 나오면 Vercel의 NEXT_PUBLIC_SUPABASE_URL을 확인한다.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/photos/**", supabaseUrl)]
      : [],
  },
  experimental: {
    // 공지 저장 요청에는 사진이 함께 온다(최대 2MB로 줄여 보냄). 기본값 1MB로는 모자라 늘린다.
    // Vercel이 받는 요청 크기가 4.5MB까지라서 이보다 크게 올려도 소용이 없다.
    serverActions: { bodySizeLimit: "4mb" },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // 다른 사이트가 로그인 화면을 겹쳐 띄워 입력을 가로채지 못하게 한다.
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/admin/login", destination: "/login", permanent: false },
      // 묶음 주소로 들어오면 첫 하위 페이지로 보낸다.
      { source: "/about", destination: "/about/greeting", permanent: false },
      { source: "/activity", destination: "/activity/meeting", permanent: false },
      { source: "/game", destination: "/game/schedule", permanent: false },
      { source: "/team", destination: "/team/player", permanent: false },
      { source: "/info", destination: "/info/faq", permanent: false },
    ];
  },
};

export default nextConfig;
