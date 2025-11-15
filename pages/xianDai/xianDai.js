const imgs = [
  { id: '1', title: '遇楼兰-突破前', src: '../../img/cards/1-现代/img1a.webp' },
  { id: '2', title: '遇楼兰-突破后', src: '../../img/cards/1-现代/img1b.webp' },
  { id: '3', title: '光年无距-突破前', src: '../../img/cards/1-现代/img2a.webp' },
  { id: '4', title: '光年无距-突破后', src: '../../img/cards/1-现代/img2b.webp' },
  { id: '5', title: '不纯物-突破前', src: '../../img/cards/1-现代/路辰-不纯物-突破前.webp' },
  { id: '6', title: '不纯物-突破后', src: '../../img/cards/1-现代/路辰-不纯物-突破后.webp' },
  { id: '7', title: '夜莺玫瑰-突破前', src: '../../img/cards/1-现代/夜莺玫瑰.jpg' },
  { id: '8', title: '夜莺玫瑰-突破后', src: '../../img/cards/1-现代/路辰-夜莺玫瑰-突破后.webp' },
  { id: '9', title: '晚春之痂-突破前', src: '../../img/cards/1-现代/路辰-晚春之痂-突破前.webp' },
  { id: '10', title: '晚春之痂-突破后', src: '../../img/cards/1-现代/路辰-晚春之痂-突破后.webp' },
  { id: '11', title: '戏梦浮生-突破前', src: '../../img/cards/1-现代/路辰-戏梦浮生-突破前.webp' },
  { id: '12', title: '戏梦浮生-突破后', src: '../../img/cards/1-现代/路辰-戏梦浮生-突破后.webp' },
  { id: '13', title: '折叠世界-突破前', src: '../../img/cards/1-现代/路辰-折叠世界-突破前.webp' },
  { id: '14', title: '折叠世界-突破后', src: '../../img/cards/1-现代/路辰-折叠世界-突破后.webp' },
  { id: '15', title: '濛濛雨霑-常规', src: '../../img/cards/1-现代/路辰-濛濛雨霑-常规.webp' },
  { id: '16', title: '擦肩-常规', src: '../../img/cards/1-现代/路辰-擦肩-常规.webp' }
];

(() => {
  const stage = document.querySelector('[data-carousel-stage]');
  const ring = document.querySelector('[data-carousel-ring]');

  if (!stage || !ring || !Array.isArray(imgs) || !imgs.length) {
    return;
  }

  const angleStep = 360 / imgs.length;
  const rotationMultiplier = 0.35;
  const decay = 0.92;
  const minMomentum = 0.1;
  const dragDirection = -1; // 反转拖拽方向：1 为原方向，-1 为反向
  const spacingScale = 1.0; // 间距放大系数（>1 更疏，<1 更紧）

  let cards = [];
  let currentRotation = 0;
  let lastPointerX = 0;
  let lastDelta = 0;
  let momentumFrame = 0;
  let resizeFrame = 0;

  cards = buildCards();
  requestAnimationFrame(configureRadius);
  updateRotation();

  stage.addEventListener('pointerdown', handlePointerDown);
  stage.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('resize', handleResize);

  function buildCards() {
    return imgs.map((item, index) => {
      const card = document.createElement('figure');
      card.className = 'carousel-card';
      card.dataset.index = String(index);
      card.style.setProperty('--card-angle', `${angleStep * index}deg`);

      const image = document.createElement('img');
      image.src = item.src;
      image.alt = item.title;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.draggable = false;
      image.addEventListener('load', () => requestAnimationFrame(configureRadius));

      const caption = document.createElement('figcaption');
      caption.textContent = item.title;

      card.append(image, caption);
      ring.appendChild(card);

      return card;
    });
  }

  function configureRadius() {
    const sample = cards[0];
    if (!sample) {
      return;
    }

    const stageWidth = stage.offsetWidth || 960;
    const sampleWidth = sample.offsetWidth || stageWidth * 0.28;
    const screenWidth = window.innerWidth || stageWidth;
    const factor = screenWidth < 720 ? 2 : screenWidth < 960 ? 2.4 : 2.8;
    const radius = Math.max(sampleWidth * factor, 420);
    const clampedRadius = Math.min(radius * spacingScale, stageWidth * 1.35);

    ring.style.setProperty('--ring-radius', `${Math.round(clampedRadius)}px`);
    updateRotation();
  }

  function updateRotation() {
    ring.style.setProperty('--rotation', `${currentRotation}deg`);
    updateCardEmphasis();
  }

  function updateCardEmphasis() {
    const normalizedRotation = ((currentRotation % 360) + 360) % 360;

    cards.forEach((card, index) => {
      const baseAngle = angleStep * index;
      const relativeAngle = ((baseAngle + normalizedRotation) % 360 + 360) % 360;
      const distance = Math.min(relativeAngle, 360 - relativeAngle);
      const normalized = Math.min(distance / 120, 1);
      const opacity = 0.25 + (1 - normalized) * 0.75;
      const scale = 0.85 + (1 - normalized) * 0.25;

      card.style.setProperty('--card-opacity', opacity.toFixed(3));
      card.style.setProperty('--card-scale', scale.toFixed(3));
      card.style.zIndex = String(100 - Math.round(normalized * 100));
    });
  }

  function handlePointerDown(event) {
    event.preventDefault();
    cancelMomentum();
    lastPointerX = event.clientX;
    lastDelta = 0;

    if (stage.setPointerCapture) {
      stage.setPointerCapture(event.pointerId);
    }

    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerup', handlePointerUp);
    ring.classList.add('is-grabbing');
  }

  function handlePointerMove(event) {
    const deltaX = event.clientX - lastPointerX;
    lastPointerX = event.clientX;
    lastDelta = Math.max(Math.min(deltaX, 60), -60);

    currentRotation += lastDelta * rotationMultiplier * dragDirection;
    updateRotation();
  }

  function handlePointerUp(event) {
    if (
      stage.releasePointerCapture &&
      typeof stage.hasPointerCapture === 'function' &&
      stage.hasPointerCapture(event.pointerId)
    ) {
      stage.releasePointerCapture(event.pointerId);
    }

    stage.removeEventListener('pointermove', handlePointerMove);
    stage.removeEventListener('pointerup', handlePointerUp);
    ring.classList.remove('is-grabbing');

    applyMomentum(lastDelta * rotationMultiplier * dragDirection);
  }

  function handleResize() {
    if (resizeFrame) {
      cancelAnimationFrame(resizeFrame);
    }

    resizeFrame = requestAnimationFrame(configureRadius);
  }

  // Ease out the drag with a small momentum effect.
  function applyMomentum(initialStep) {
    if (!initialStep) {
      return;
    }

    let step = initialStep;

    cancelMomentum();

    const tick = () => {
      step *= decay;

      if (Math.abs(step) < minMomentum) {
        momentumFrame = 0;
        return;
      }

      currentRotation += step;
      updateRotation();
      momentumFrame = requestAnimationFrame(tick);
    };

    momentumFrame = requestAnimationFrame(tick);
  }

  function cancelMomentum() {
    if (momentumFrame) {
      cancelAnimationFrame(momentumFrame);
      momentumFrame = 0;
    }
  }
})();



