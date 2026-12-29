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
  return 'title';
}
module.exports = { passTitle };
