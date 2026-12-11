const {test,expect}=require('@playwright/test');
test('TCP sequence diagram highlights the latest segment',async({page})=>{
 await page.goto('/tcp-connection-lab.html');
 await page.locator('#step').click();
 await expect(page.locator('#timeline line[stroke="#83eacb"]')).toHaveCount(1);
 await page.locator('#step').click();
 await expect(page.locator('#timeline line[stroke="#83eacb"]')).toHaveCount(1);
 await expect(page.locator('#timeline line[stroke="#b9a0ff"]')).toHaveCount(1);
 await page.locator('#reset').click();
 await expect(page.locator('#timeline line[stroke="#83eacb"]')).toHaveCount(0);
});
