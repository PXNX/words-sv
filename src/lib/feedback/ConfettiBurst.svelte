<script lang="ts">
  // A short confetti burst with simple physics (gravity + drag + spin).
  // Drawn on a canvas so it stays cheap and doesn't affect layout.
  let { active = false }: { active?: boolean } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();

  type Piece = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    rot: number;
    vr: number;
    w: number;
    h: number;
    color: string;
    life: number;
    maxLife: number;
    shape: 'rect' | 'circle';
  };

  const COLORS = ['#58a86a', '#5b9bd5', '#e6a527', '#d9546a', '#7fc08f', '#f0c36a', '#8bb8e8'];

  function spawn(width: number, height: number): Piece[] {
    const originX = width * 0.5;
    const originY = height * 0.42;
    const pieces: Piece[] = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 140 + Math.random() * 220;
      pieces.push({
        x: originX + (Math.random() - 0.5) * 20,
        y: originY + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed * (0.6 + Math.random() * 0.8),
        vy: Math.sin(angle) * speed - Math.random() * 80,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 10,
        w: 5 + Math.random() * 5,
        h: 4 + Math.random() * 6,
        color: COLORS[i % COLORS.length] ?? '#58a86a',
        life: 0,
        maxLife: 0.9 + Math.random() * 0.5,
        shape: i % 3 === 0 ? 'circle' : 'rect',
      });
    }
    return pieces;
  }

  $effect(() => {
    if (!active || !canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(120, rect.width);
    const height = Math.max(120, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pieces = spawn(width, height);
    let last = performance.now();
    let raf = 0;

    const gravity = 520; // px/s^2
    const drag = 0.985;

    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);

      let alive = false;
      for (const p of pieces) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        alive = true;

        p.vy += gravity * dt;
        p.vx *= drag;
        p.vy *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vr *= 0.995;
        p.rot += p.vr * dt;

        const t = p.life / p.maxLife;
        const alpha = t < 0.1 ? t / 0.1 : 1 - Math.pow((t - 0.1) / 0.9, 1.4);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (alive) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, width, height);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  });
</script>

{#if active}
  <canvas class="confetti" bind:this={canvas} aria-hidden="true"></canvas>
{/if}

<style>
  .confetti {
    position: absolute;
    inset: -20% -10% -40% -10%;
    width: 120%;
    height: 160%;
    pointer-events: none;
    overflow: visible;
  }
  @media (prefers-reduced-motion: reduce) {
    .confetti {
      display: none;
    }
  }
</style>
