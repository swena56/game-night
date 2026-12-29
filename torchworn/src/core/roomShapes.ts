/** A cross has centered horizontal and vertical arms, with matching parity to keep each arm symmetric. */
export function crossRoomContains(x: number, y: number, width: number, height: number): boolean {
  const arm = (size: number) => {
    let span = Math.max(2, Math.round(size / 3));
    if ((size - span) % 2 !== 0) span++;
    return span;
  };
  const w = arm(width), h = arm(height);
  const left = (width - w) / 2, top = (height - h) / 2;
  return (x >= left && x < left + w) || (y >= top && y < top + h);
}
