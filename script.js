/* ===== ПОЯВЛЕНИЕ БЛОКОВ ПРИ СКРОЛЛЕ ===== */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('animate-in');
      io.unobserve(e.target);
    }
  });
}, {threshold:.15});

document
  .querySelectorAll('.story__text, .story__media, .letter__text, .letter__sign')
  .forEach(el => io.observe(el));

/* ===== ЛЕПЕСТКИ (без глюков на исчезновении) ===== */
const canvas = document.getElementById('petals');
const ctx = canvas.getContext('2d');
let petals = [];
let animationId = null;

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener('resize', resize);
resize();

function burst() {
  // Защита от спама (если уже много лепестков)
  if (petals.length > 100) return; 

  for (let i = 0; i < 60; i++) {
    petals.push({
      x: Math.random() * innerWidth,
      y: -20 - Math.random() * 100, // появляются за верхним краем
      vx: (Math.random() - .5) * 2, 
      vy: 1.5 + Math.random() * 1.5,    
      size: 6 + Math.random() * 8,
      rotation: Math.random() * 360,
      vr: (Math.random() - .5) * 2,
      color: ['#f3d8d8', '#e8c5c5', '#f9e8e8', '#d4b6b6'][Math.floor(Math.random()*4)],
      // Задаем точку, где лепесток начнет исчезать (за 100px до низа)
      fadeY: innerHeight - 150 - Math.random() * 100 
    });
  }

  if (!animationId) {
    loop();
  }
}

function loop() {
  // Очищаем холст
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Проходимся по каждому лепестку
  for (let i = petals.length - 1; i >= 0; i--) {
    let p = petals[i];
    
    // Движение
    p.x += p.vx + Math.sin(p.y * 0.02) * 0.8; 
    p.y += p.vy;
    p.rotation += p.vr;
    
    // Вычисляем прозрачность (начинает таять за 100px до низа)
    let alpha = 1;
    if (p.y > p.fadeY) {
      alpha = Math.max(0, 1 - (p.y - p.fadeY) / 100);
    }
    
    // Если лепесток полностью растаял или улетел за экран — удаляем его
    if (alpha <= 0 || p.y > innerHeight + 20) {
      petals.splice(i, 1); // Удаляем из массива именно этот лепесток
      continue;
    }
    
    // Отрисовка
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation * Math.PI / 180);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha;
    
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size/2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  
  // Запускаем следующий кадр, если есть что рисовать
  if (petals.length > 0) {
    animationId = requestAnimationFrame(loop);
  } else {
    animationId = null; // Останавливаем цикл, когда лепестки закончились
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Очищаем остатки
  }
}

document.getElementById('heartBtn')?.addEventListener('click', burst);