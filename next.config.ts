import type { NextConfig } from 'next';
const config:NextConfig = {reactStrictMode:true,outputFileTracingExcludes:{"/*":["./mansion/**/*"]},
  async redirects(){return [{source:'/v2/financing',destination:'/v2/finance-conditions',permanent:false},{source:'/v2/renewal-costs',destination:'/v2/conditions',permanent:false}];}
};
export default config;
