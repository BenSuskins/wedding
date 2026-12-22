type SprigVariant =
  "hero" | "intro" | "schedule" | "venues" | "rsvp" | "footer";

type Shape = {
  color: "cornflower" | "eucalyptus" | "lavender" | "peach";
  strokeWidth: number;
  opacity?: number;
} & (
  | { path: string; flatEnds?: boolean }
  | { circle: [x: number, y: number, radius: number] }
);

type Drawing = {
  width: number;
  height: number;
  opacity?: number;
  shapes: Shape[];
};

const drawings: Record<SprigVariant, Drawing> = {
  hero: {
    width: 90,
    height: 60,
    shapes: [
      {
        color: "cornflower",
        strokeWidth: 1.2,
        opacity: 0.45,
        path: "M20 56 C22 44, 25 32, 28 18",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.35,
        path: "M24 38 C18 34, 10 33, 6 30",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.38,
        path: "M26 28 C32 24, 40 22, 46 19",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.3,
        path: "M30 56 C35 42, 42 28, 50 14",
      },
      {
        color: "eucalyptus",
        strokeWidth: 1,
        opacity: 0.3,
        path: "M40 34 C48 30, 56 30, 62 28",
      },
      {
        color: "eucalyptus",
        strokeWidth: 1,
        opacity: 0.25,
        path: "M44 26 C50 20, 58 18, 64 14",
      },
      {
        color: "cornflower",
        strokeWidth: 1.1,
        opacity: 0.55,
        circle: [28, 17, 3],
      },
      {
        color: "cornflower",
        strokeWidth: 0.8,
        opacity: 0.4,
        circle: [28, 17, 1.2],
      },
      { color: "peach", strokeWidth: 1, opacity: 0.5, circle: [6, 29, 2.5] },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.45,
        circle: [50, 13, 2],
      },
      { color: "peach", strokeWidth: 0.9, opacity: 0.4, circle: [46, 18, 1.3] },
      {
        color: "eucalyptus",
        strokeWidth: 0.9,
        opacity: 0.3,
        circle: [62, 27, 1.8],
      },
    ],
  },
  intro: {
    width: 72,
    height: 52,
    shapes: [
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.5,
        path: "M36 48 C34 38, 30 28, 26 18",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.5,
        path: "M36 48 C37 36, 40 26, 44 14",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.4,
        path: "M36 40 C32 36, 26 34, 20 35",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.4,
        path: "M36 32 C40 28, 48 28, 52 26",
      },
      {
        color: "peach",
        strokeWidth: 1,
        opacity: 0.45,
        path: "M36 44 C30 40, 22 42, 18 40",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.5,
        circle: [26, 17, 2.5],
      },
      { color: "peach", strokeWidth: 1, opacity: 0.55, circle: [44, 13, 2] },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.4,
        circle: [19, 35, 1.5],
      },
      { color: "lavender", strokeWidth: 1, opacity: 0.4, circle: [52, 25, 2] },
      { color: "peach", strokeWidth: 1, opacity: 0.4, circle: [17, 39, 1.5] },
    ],
  },
  schedule: {
    width: 64,
    height: 42,
    shapes: [
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.38,
        path: "M10 38 C14 28, 20 18, 26 8",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.3,
        path: "M18 26 C24 22, 32 20, 40 18",
      },
      {
        color: "eucalyptus",
        strokeWidth: 1,
        opacity: 0.28,
        path: "M22 18 C28 12, 36 10, 44 8",
      },
      {
        color: "peach",
        strokeWidth: 1,
        opacity: 0.35,
        path: "M14 32 C10 28, 6 26, 2 28",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.5,
        circle: [26, 7, 2.5],
      },
      { color: "peach", strokeWidth: 1, opacity: 0.45, circle: [2, 28, 2] },
      {
        color: "eucalyptus",
        strokeWidth: 0.9,
        opacity: 0.32,
        circle: [44, 7, 1.5],
      },
    ],
  },
  venues: {
    width: 110,
    height: 38,
    shapes: [
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.38,
        path: "M30 34 C28 24, 24 16, 18 6",
      },
      {
        color: "eucalyptus",
        strokeWidth: 1,
        opacity: 0.3,
        path: "M24 22 C18 18, 10 18, 4 20",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.5,
        circle: [18, 5, 2.5],
      },
      {
        color: "eucalyptus",
        strokeWidth: 0.9,
        opacity: 0.35,
        circle: [4, 20, 1.8],
      },
      {
        color: "cornflower",
        strokeWidth: 0.8,
        opacity: 0.2,
        path: "M48 19 L62 19",
        flatEnds: true,
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.38,
        path: "M80 34 C82 24, 86 16, 92 6",
      },
      {
        color: "eucalyptus",
        strokeWidth: 1,
        opacity: 0.3,
        path: "M86 22 C92 18, 100 18, 106 20",
      },
      { color: "peach", strokeWidth: 1, opacity: 0.5, circle: [92, 5, 2.5] },
      {
        color: "cornflower",
        strokeWidth: 0.9,
        opacity: 0.35,
        circle: [106, 20, 1.8],
      },
      {
        color: "lavender",
        strokeWidth: 0.9,
        opacity: 0.35,
        circle: [55, 10, 2],
      },
    ],
  },
  rsvp: {
    width: 60,
    height: 44,
    shapes: [
      {
        color: "peach",
        strokeWidth: 1,
        opacity: 0.5,
        path: "M30 42 C28 32, 24 22, 20 12",
      },
      {
        color: "peach",
        strokeWidth: 1,
        opacity: 0.5,
        path: "M30 42 C32 32, 36 22, 40 10",
      },
      {
        color: "lavender",
        strokeWidth: 1,
        opacity: 0.4,
        path: "M30 34 C26 30, 18 30, 14 31",
      },
      {
        color: "lavender",
        strokeWidth: 1,
        opacity: 0.4,
        path: "M30 28 C34 24, 42 24, 46 23",
      },
      { color: "peach", strokeWidth: 1, opacity: 0.5, circle: [20, 11, 2] },
      {
        color: "cornflower",
        strokeWidth: 1,
        opacity: 0.45,
        circle: [40, 9, 2.5],
      },
      {
        color: "lavender",
        strokeWidth: 1,
        opacity: 0.45,
        circle: [13, 31, 1.5],
      },
      { color: "peach", strokeWidth: 1, opacity: 0.4, circle: [46, 22, 1.5] },
    ],
  },
  footer: {
    width: 44,
    height: 30,
    opacity: 0.4,
    shapes: [
      {
        color: "cornflower",
        strokeWidth: 1,
        path: "M22 28 C20 20, 16 12, 12 4",
      },
      {
        color: "cornflower",
        strokeWidth: 1,
        path: "M22 28 C24 20, 28 12, 32 4",
      },
      {
        color: "eucalyptus",
        strokeWidth: 1,
        opacity: 0.7,
        path: "M18 18 C14 14, 8 14, 4 16",
      },
      { color: "cornflower", strokeWidth: 1, circle: [12, 3, 2] },
      { color: "peach", strokeWidth: 1, circle: [32, 3, 1.5] },
      {
        color: "eucalyptus",
        strokeWidth: 0.9,
        opacity: 0.7,
        circle: [4, 16, 1.5],
      },
    ],
  },
};

export function Sprig({ variant }: { variant: SprigVariant }) {
  const { width, height, opacity, shapes } = drawings[variant];
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      style={{ opacity }}
    >
      {shapes.map((shape, index) => (
        <SprigShape key={index} shape={shape} />
      ))}
    </svg>
  );
}

function SprigShape({ shape }: { shape: Shape }) {
  const stroke = `var(--color-${shape.color})`;
  const { strokeWidth, opacity } = shape;
  if ("path" in shape)
    return (
      <path
        d={shape.path}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap={shape.flatEnds ? "butt" : "round"}
        opacity={opacity}
      />
    );
  const [x, y, radius] = shape.circle;
  return (
    <circle
      cx={x}
      cy={y}
      r={radius}
      stroke={stroke}
      strokeWidth={strokeWidth}
      fill="none"
      opacity={opacity}
    />
  );
}
