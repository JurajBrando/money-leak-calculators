import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir:'./tests',testMatch:'**/*.browser.spec.mjs',workers:2,retries:0,
 use:{baseURL:'http://127.0.0.1:4173',browserName:'chromium',headless:true},
 webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',url:'http://127.0.0.1:4173',timeout:30000,reuseExistingServer:false},
 reporter:[['list'],['html',{open:'never'}]]
});
