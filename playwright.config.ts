import {defineConfig} from "@playwright/test";
export default defineConfig({
 testDir:"./tests",timeout:120000,workers:1,
 use:{baseURL:process.env.ACADEMY_FRONTEND_URL||"http://localhost:3000",headless:true,viewport:{width:1440,height:1000},launchOptions:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--single-process"]}:undefined},
 reporter:"list"
});
