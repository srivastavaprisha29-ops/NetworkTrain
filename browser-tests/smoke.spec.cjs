const {test,expect}=require('@playwright/test');
const pages=['simulation.html','packet-inspector.html','topology.html','routing-lab.html','tcp-lab.html','performance-lab.html','numerical-lab.html','practice-lab.html','troubleshooting-lab.html','fault-lab.html','udp-lab.html','tcp-header-lab.html','tcp-connection-lab.html','tcp-flow-lab.html','tcp-reliability-lab.html','tcp-timing-lab.html','application-server-lab.html','dns-lab.html','dhcp-lab.html','http-lab.html','journey-lab.html'];
for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
 test.describe(viewport.width+'px',()=>{test.use({viewport});
 test('homepage and laboratory directory',async({page})=>{await page.goto('/index.html');await page.getByRole('link',{name:'Interactive labs'}).click();await expect(page).toHaveURL(/laboratories\.html$/);for(const path of pages)await expect(page.locator('a[href="'+path+'"]')).toHaveCount(1);});
 for(const path of pages)test(path,async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://127.0.0.1:8000/'))errors.push(r.status()+' '+r.url());});const response=await page.goto('/'+path);expect(response.ok()).toBeTruthy();await page.waitForLoadState('networkidle');await expect(page.locator('body')).toBeVisible();expect(errors).toEqual([]);});
 });}
