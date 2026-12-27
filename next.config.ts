import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
