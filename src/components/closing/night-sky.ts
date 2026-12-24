type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; color: string };
type Rocket = { x: number; y: number; from: number; to: number; age: number; time: number; color: string; size: number };

const COLORS = ["#ff8fab", "#ffd75e", "#ff5d73", "#fff1e0", "#f9b9cb"];
const SPARKS = 84;
/** Seberapa cepat percikan melambat dan jatuh. */
const DRAG = 1.9;

/** Langit malam di kanvas: bintang yang berkelip dan kembang api berbentuk hati. */
export class NightSky {
  /** Kembang api hanya dinyalakan setelah lilinnya ditiup. */
  celebrating = false;

  private context: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private stars: { x: number; y: number; size: number; phase: number }[] = [];
  private rockets: Rocket[] = [];
  private sparks: Spark[] = [];
  private wait = 0;
  private fired = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.context = canvas.getContext("2d")!;
    this.resize();
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(170, Math.round((this.width * this.height) / 4500));
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() ** 1.3 * this.height,
      size: 0.5 + Math.random() ** 3 * 1.5,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  /** Satu gambar; `delta` dan `now` dalam detik. */
  draw(delta: number, now: number) {
    const { context: c, width, height } = this;
    c.clearRect(0, 0, width, height);

    c.fillStyle = "#fff6ec";
    for (const star of this.stars) {
      c.globalAlpha = 0.35 + 0.45 * Math.sin(now * 1.3 + star.phase) ** 2;
      c.beginPath();
      c.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      c.fill();
    }

    if (this.celebrating) this.launch(delta);
    this.drawRockets(delta);
    this.drawSparks(delta);
    c.globalAlpha = 1;
  }

  private launch(delta: number) {
    this.wait -= delta;
    if (this.wait > 0) return;
    // Beberapa yang pertama beruntun, setelah itu sesekali saja.
    this.fired += 1;
    this.wait = this.fired < 6 ? 0.45 : 1.6 + Math.random() * 1.4;
    const side = this.fired % 2 ? 0.12 + Math.random() * 0.26 : 0.62 + Math.random() * 0.26;
    this.rockets.push({
      x: this.width * side,
      y: this.height,
      from: this.height,
      to: this.height * (0.1 + Math.random() * 0.4),
      age: 0,
      time: 0.9 + Math.random() * 0.3,
      color: COLORS[this.fired % COLORS.length],
      size: Math.min(this.width, this.height) * (0.16 + Math.random() * 0.09),
    });
  }

  private drawRockets(delta: number) {
    const { context: c } = this;
    this.rockets = this.rockets.filter((rocket) => {
      rocket.age += delta;
      const progress = Math.min(1, rocket.age / rocket.time);
      rocket.y = rocket.from + (rocket.to - rocket.from) * (1 - (1 - progress) ** 2);
      c.globalAlpha = 0.9 * (1 - progress * 0.6);
      c.strokeStyle = rocket.color;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(rocket.x, rocket.y);
      c.lineTo(rocket.x, rocket.y + 26 * (1 - progress) + 4);
      c.stroke();
      if (progress < 1) return true;
      this.explode(rocket);
      return false;
    });
  }

  private explode({ x, y, color, size }: Rocket) {
    for (let i = 0; i < SPARKS; i++) {
      const angle = (i / SPARKS) * Math.PI * 2;
      // Kurva hati, tingginya sekitar 1 satuan. Percikan berhenti di sekitar kurva ini karena melambat.
      const heartX = Math.sin(angle) ** 3;
      const heartY = -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 16;
      const reach = size * DRAG * (i % 4 ? 1 : 0.6);
      this.sparks.push({ x, y, vx: heartX * reach, vy: heartY * reach, age: 0, life: 2 + Math.random() * 0.8, color });
    }
  }

  private drawSparks(delta: number) {
    const { context: c } = this;
    const slow = Math.exp(-DRAG * delta);
    this.sparks = this.sparks.filter((spark) => {
      spark.age += delta;
      spark.x += spark.vx * delta;
      spark.y += spark.vy * delta + spark.age * 14 * delta;
      spark.vx *= slow;
      spark.vy *= slow;
      const left = 1 - spark.age / spark.life;
      if (left <= 0) return false;
      // Lingkaran redup di luar sebagai pendar; jauh lebih ringan daripada shadowBlur.
      const radius = 1.3 + 1.9 * left;
      c.fillStyle = spark.color;
      for (const [size, alpha] of [[radius * 3, 0.16], [radius, 1]]) {
        c.globalAlpha = Math.min(1, left * 1.6) * alpha;
        c.beginPath();
        c.arc(spark.x, spark.y, size, 0, Math.PI * 2);
        c.fill();
      }
      return true;
    });
  }
}
