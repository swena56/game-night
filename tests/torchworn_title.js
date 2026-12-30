// The title screen stands in front of every fresh solo run. Press its button when it is there.
// Browser scripts call this before touching the starting boon or the game itself. Answers what it met: 'title', 'draft' or
// 'neither'. The view stands still behind the title, on purpose, so whoever plays on after a 'neither' may see no frame drawn.
async function passTitle(page, timeout = 15000) {
  const begin = page.locator('[data-testid="title-begin"]');
  const first = await Promise.race([
    begin.waitFor({ timeout }).then(() => 'title'),
    page.locator('[data-testid="boon-draft"]').waitFor({ timeout }).then(() => 'draft'),
  ]).catch(() => 'neither');
  // both can be up at once, the title in front
  if (first === 'neither' || !(await begin.count())) return first;
  await begin.click();
  await begin.waitFor({ state: 'detached', timeout });
  await lit(page);
  return 'title';
}

// No turn is taken while the dungeon's first picture is still being made; in software that takes a while.
const lit = (page) => page.locator('[data-testid="unlit"]').waitFor({ state: 'detached', timeout: 60000 });

// The offering altar in front of a party's run: leave it without an offering, and see that it is gone. A page that is still
// busy with its 3D view may say "Try again shortly": then press again, as a person would. It has to let go in the end: a slow
// page was once locked out of its own seat, and every press was lost (REL-26).
async function passAltar(page) {
  const altar = page.locator('[data-testid="boon-draft"]');
  if (!(await altar.count())) return;
  await page.getByText('Skip introduction', { exact: true }).click();
  for (let presses = 1; presses <= 3; presses++) {
    await page.getByText('Descend without an offering', { exact: true }).click();
    if (await altar.waitFor({ state: 'detached', timeout: 10000 }).then(() => true, () => false)) return lit(page);
  }
  throw new Error(`the offering altar stayed after three presses, saying: ${(await page.locator('.spd-toast').allTextContents()).join(' | ') || 'nothing'}`);
}
module.exports = { passTitle, passAltar, lit };
