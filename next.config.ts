import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
