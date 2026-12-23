import {test, expect} from '@playwright/test';

// Real browser and production frontend build; service responses are explicit fixtures.
// Live PostgreSQL and API authorization are covered by the backend CI smoke test.
test.beforeEach(async ({page}) => {
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname;
    const headers = {'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,PUT,DELETE,OPTIONS'};
    if (route.request().method() === 'OPTIONS') return route.fulfill({status:204,headers,body:''});
    const json = path.endsWith('/providers') ? {emailRegistration:true,google:true,github:true} :
      path.endsWith('/public/runtimes') ? [{version:21,enabled:false,guestEnabled:false}] : path.endsWith('/public/community') ? [] : path.endsWith('/discovery') ? {updates:[]} : {};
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
  await expect(page.locator('#execution-output')).toContainText('No code was executed');
});
test('released edition and trust copy, mobile viewport', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#course/27');
  await expect(page.locator('#content')).toContainText("What's new in Java 27");
  await expect(page.locator('#auth-dialog')).not.toBeVisible();
  await page.goto('/#policy/privacy');
  await expect(page.locator('#content')).toContainText('Accounts store identity details');
  await expect(page.locator('#content')).not.toContainText('offline simulations');
  await expect(page.getByRole('button',{name:'Java Brew home'})).toBeVisible();
});

test('Java 27 and compact narrated visuals', async ({page}) => {
  await page.goto('/#course/27');
  await expect(page.locator('.feature-card')).toHaveCount(9);
  await page.goto('/#lesson/21/mockito-doubles');
  await page.getByRole('tab',{name:'Visual explorer'}).click();
  await expect(page.locator('.bespoke-scene .actor')).toHaveCount(3);
  await expect(page.locator('.v62-player')).toBeVisible();
  await expect(page.locator('.brew-dsa-note')).toContainText('Arrange the stub');
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await expect(page.locator('.brew-dsa-note')).toContainText('Invoke the service');
  await expect(page.locator('.brew-dsa-transcript')).toBeVisible();
});
test('guest assessment uses server-scored feedback', async ({page}) => {
  await page.route('**/public/knowledge-check/mockito-doubles', async route => {
    const headers={'access-control-allow-origin':'*','access-control-allow-headers':'content-type,authorization','access-control-allow-methods':'GET,POST,OPTIONS'};
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers,body:''});
    if(route.request().method()==='POST'){
      expect(route.request().postDataJSON()).toEqual({answers:[1]});
      return route.fulfill({json:{score:100,feedback:[{correctOption:1,explanation:'A stub provides controlled responses.'}]},headers});
    }
    return route.fulfill({json:[{id:'fixture',prompt:'What does a stub provide?',optionA:'Production DB',optionB:'Controlled responses',optionC:'A thread',optionD:'A URL'}],headers});
  });
  await page.goto('/#lesson/21/mockito-doubles');
  await page.getByRole('tab',{name:'Knowledge check'}).click();
  await page.getByRole('button',{name:/Controlled responses/}).click();
  await page.getByRole('button',{name:'Submit answers'}).click();
  await expect(page.locator('.quiz-score')).toContainText('100%');
  await expect(page.locator('.quiz-feedback')).toContainText('controlled responses');
});

test('V7 atlas, field guide and incident navigation', async ({page}) => {
  await page.goto('/#atlas');
  await expect(page.getByRole('heading',{name:'Engineering atlas',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'All field guides'}).click();
  await expect(page.getByRole('heading',{name:'Engineering field guides',exact:true})).toBeVisible();
  await page.goto('/#incident/retry');
  await expect(page.getByRole('heading',{name:'Retry amplification',exact:true})).toBeVisible();
  await page.locator('#v7-param-0').fill('10');
  await page.locator('#v7-param-1').fill('3');
  await page.locator('#v7-param-2').fill('2');
  await page.getByRole('button',{name:'Run model'}).click();
  await expect(page.locator('#v7-model')).toContainText('60');
  await page.goto('/#challenge-preview/idempotent-total');
  await expect(page.getByRole('heading',{name:'Idempotent invoice total',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:/Submit for grading/})).toBeVisible();
});

test('engineering map, masterclass, capstone and filtered challenges', async ({page}) => {
  await page.goto('/#engineering-hub');
  await expect(page.getByRole('heading',{name:'Engineering learning map'})).toBeVisible();
  await page.getByRole('button',{name:'Runnable capstones'}).click();
  await expect(page.getByRole('heading',{name:'Runnable engineering capstones'})).toBeVisible();
  await page.getByRole('button',{name:/Inventory API/}).click();
  await expect(page.getByRole('link',{name:'Download complete project (.zip)'})).toHaveAttribute('href','/projects/inventory-api.zip');
  await expect(page.getByRole('heading',{name:'Checkpoint evidence'})).toBeVisible();
  await page.goto('/#masterclass/http-idempotency');
  await expect(page.getByRole('heading',{name:'Idempotency as an API contract'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Failure mode to watch'})).toBeVisible();
  await page.goto('/#practice-new');
  await page.locator('#verified-q').fill('cache');
  await page.locator('#verified-level').selectOption('Advanced');
  await expect(page.getByRole('heading',{name:'Count LRU cache misses'})).toBeVisible();
  await page.goto('/#feedback');
  await expect(page.getByRole('heading',{name:'Developer feedback'})).toBeVisible();
  await page.getByRole('button',{name:'Sign in',exact:true}).last().click();
  await expect(page.locator('#auth-dialog')).toBeVisible();
});
