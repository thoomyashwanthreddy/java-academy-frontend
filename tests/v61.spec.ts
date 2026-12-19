import {test, expect} from '@playwright/test';

// Real browser and production frontend build; service responses are explicit fixtures.
// Live PostgreSQL and API authorization are covered by the backend CI smoke test.
test.beforeEach(async ({page}) => {
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname;
    const headers = {'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS'};
    if (route.request().method() === 'OPTIONS') return route.fulfill({status:204,headers,body:''});
    const json = path.endsWith('/providers') ? {emailRegistration:true,google:true,github:true} :
      path.endsWith('/public/community') ? [] : path.endsWith('/discovery') ? {updates:[]} : {};
    await route.fulfill({json,headers});
  });
});
test('guest browsing, contextual gate and exact Back path', async ({page}) => {
  await page.goto('/#home');
  await expect(page.getByRole('button',{name:'Java Brew home'})).toBeVisible();
  await expect(page.getByRole('heading',{name:/From first line/})).toBeVisible();
  await page.goto('/#studio/bug');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  const studioTitle = await page.getByRole('heading',{level:1}).innerText();
  const related = page.locator('[data-route^="lesson/"]').first();
  await related.click();
  await expect(page.locator('#auth-dialog')).not.toBeVisible();
  await expect(page.locator('#content')).not.toContainText('Public lesson');
  await page.locator('[data-action="bookmark-toggle"]').click();
  await expect(page.locator('#auth-dialog')).toBeVisible();
  await expect(page.locator('#auth-dialog')).toContainText('Bookmarking this topic');
  await page.getByRole('button',{name:'Close sign-in'}).click();
  await page.locator('[data-action="nav-back"]').click();
  await expect(page.getByRole('heading',{level:1})).toHaveText(studioTitle);
});
test('guest search and playground expected output', async ({page}) => {
  await page.goto('/#search');
  await page.locator('#global-q').fill('HashMap');
  await expect(page.locator('#global-results [data-route]').first()).toBeVisible();
  await page.locator('#global-results [data-route]').first().click();
  await page.locator('[data-action="nav-back"]').click();
  await expect(page.locator('#global-q')).toHaveValue('HashMap');
  await page.goto('/#detail/playground');
  await page.locator('[data-action="example-output"]').click();
  await expect(page.locator('#execution-output')).toContainText('Your edited code was not executed');
  await page.locator('[data-action="playground-run"]').click();
  await expect(page.locator('#auth-dialog')).toBeVisible();
});
test('future edition and trust copy, mobile viewport', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#course/27');
  await expect(page.locator('#content')).toContainText('not a published course');
  await expect(page.locator('#auth-dialog')).not.toBeVisible();
  await page.goto('/#policy/privacy');
  await expect(page.locator('#content')).toContainText('Accounts store identity details');
  await expect(page.locator('#content')).not.toContainText('offline simulations');
  await expect(page.getByRole('button',{name:'Java Brew home'})).toBeVisible();
});
