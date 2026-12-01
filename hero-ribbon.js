(() => {
  const canvas = document.querySelector('.hero-ribbon');
  const context = canvas.getContext('2d');
  if (!context) return;

  // Each anchor describes the center of the ribbon and its cross-section.
  const anchors = [
    [-.28, .71, .02, .22],
    [ .10, .76, -.04, .20],
    [ .32, .40, -.08, .16],
    [ .46, -.19, -.09, -.04],
    [ .56, .13, .025, -.19],
    [ .63, .73, .12, -.12],
    [ .74, 1.21, .075, .06],
    [ .95, .82, -.06, .16],
    [1.29, .41, -.15, .12],
  ];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let elapsed = 0;
  let previousTime = null;
  let frame = null;
  let inView = false;

  function trace(points, connect = false) {
    const [start] = points;
    if (connect) context.lineTo(start.x, start.y);
    else context.moveTo(start.x, start.y);

    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];
      const before = points[Math.max(0, i - 1)];
      const after = points[Math.min(i + 2, points.length - 1)];
      context.bezierCurveTo(
        current.x + (next.x - before.x) / 6,
        current.y + (next.y - before.y) / 6,
        next.x - (after.x - current.x) / 6,
        next.y - (after.y - current.y) / 6,
        next.x, next.y,
      );
    }
  }

  function render() {
    if (!width || !height) return;
    const phase = elapsed * 2 * Math.PI / 34000;
    const sections = anchors.map(([x, y, crossX, crossY], index) => {
      const sway = phase + index * .78;
      return {
        x: width * (x + .026 * Math.sin(sway)),
        y: height * (y + .084 * Math.sin(sway + .9)),
        crossX: width * (crossX + .035 * Math.sin(sway + 1.1)),
        crossY: height * (crossY + .055 * Math.cos(sway)),
      };
    });
    const edge = level => sections.map(section => ({
      x: section.x + level * section.crossX,
      y: section.y + level * section.crossY,
    }));

    function fillBand(start, end, fill) {
      context.beginPath();
      trace(edge(start));
      trace(edge(end).reverse(), true);
      context.closePath();
      context.fillStyle = fill;
      context.fill('evenodd');
    }

    context.clearRect(0, 0, width, height);
    const silk = context.createLinearGradient(0, height * .9, width, height * .18);
    silk.addColorStop(0, 'rgba(136, 108, 189, .10)');
    silk.addColorStop(.37, 'rgba(164, 133, 207, .14)');
    silk.addColorStop(.63, 'rgba(117, 84, 184, .21)');
    silk.addColorStop(1, 'rgba(157, 145, 211, .13)');
    fillBand(-1, 1, silk);
    fillBand(-1, -.62, 'rgba(129, 95, 188, .07)');
    fillBand(.35, .76, 'rgba(255, 255, 255, .21)');

    const weave = context.createLinearGradient(0, 0, width, height);
    weave.addColorStop(0, 'rgba(118, 86, 175, .12)');
    weave.addColorStop(.59, 'rgba(118, 86, 175, .27)');
    weave.addColorStop(1, 'rgba(118, 86, 175, .16)');
    context.strokeStyle = weave;
    context.lineWidth = .75;
    for (const level of [-1, -.82, -.55, -.22, .09, .43, .73, 1]) {
      context.beginPath();
      trace(edge(level));
      context.stroke();
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    render();
  }

  function animate(time) {
    if (previousTime !== null) elapsed += time - previousTime;
    previousTime = time;
    render();
    frame = requestAnimationFrame(animate);
  }

  function updateMotion() {
    if (inView && !document.hidden && !reducedMotion.matches) {
      if (frame === null) frame = requestAnimationFrame(animate);
      return;
    }
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    previousTime = null;
  }

  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateMotion();
  }).observe(canvas);
  reducedMotion.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
})();
