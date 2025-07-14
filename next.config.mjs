import createNextIntlPlugin from "next-intl/plugin";
import path from "path";
import { fileURLToPath } from "url";

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const config = {
  typescript: {
    ignoreBuildErrors: true,
  },
  output: "standalone",
  // 设置服务器端口
  server: {
    port: 7864
  },
  // 设置开发服务器端口
  devServer: {
    port: 7864
  }
};

export default withNextIntl(config);
