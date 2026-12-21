import type { NextConfig } from 'next';
const config:NextConfig = {reactStrictMode:true,outputFileTracingExcludes:{"/*":["./mansion/**/*"]}};
export default config;
