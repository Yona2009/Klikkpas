import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import WebView from "react-native-webview";

export type VenueKey = "jis" | "gbk" | "arena";

export type MapSeat = {
  catId: string;
  label: string;
  color: string;
  x: number;
  y: number;
  row: number;
};

type Zone = {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rows: number;
  columns: number;
};

export type VenueLayout = {
  width: number;
  height: number;
  stage: { x: number; y: number; width: number; height: number };
  zones: Zone[];
  seats: MapSeat[];
};

const GOLD = "#D4AF37";
const WHITE = "#FFFFFF";
const MUTED = "#8E8E99";

const createSeats = (zones: Zone[]): MapSeat[] =>
  zones.flatMap((zone) => {
    const seats: MapSeat[] = [];

    for (let row = 0; row < zone.rows; row++) {
      for (let col = 0; col < zone.columns; col++) {
        const paddingX = Math.min(5, zone.width * 0.08);
        const paddingY = Math.min(5, zone.height * 0.12);

        const usableWidth = Math.max(1, zone.width - paddingX * 2);
        const usableHeight = Math.max(1, zone.height - paddingY * 2);

        seats.push({
          catId: zone.id,
          label: `${zone.label} · Row ${row + 1}`,
          color: zone.color,
          x: zone.x + paddingX + ((col + 0.5) / zone.columns) * usableWidth,
          y: zone.y + paddingY + ((row + 0.5) / zone.rows) * usableHeight,
          row,
        });
      }
    }

    return seats;
  });

const createLayout = (
  width: number,
  height: number,
  stage: VenueLayout["stage"],
  zones: Zone[],
): VenueLayout => ({
  width,
  height,
  stage,
  zones,
  seats: createSeats(zones),
});

/* JAKARTA INTERNATIONAL STADIUM */

const JIS = createLayout(
  390,
  470,
  { x: 139, y: 22, width: 112, height: 34 },
  [
    { id: "vip", label: "VIP", color: "#F04462", x: 151, y: 76, width: 88, height: 34, rows: 2, columns: 5 },
    { id: "festival-a", label: "FESTIVAL A", color: "#9580E8", x: 108, y: 119, width: 174, height: 42, rows: 3, columns: 9 },
    { id: "festival-b", label: "FESTIVAL B", color: "#65D3D4", x: 108, y: 169, width: 174, height: 36, rows: 2, columns: 9 },
    { id: "cat-1", label: "CAT 1", color: "#2879E8", x: 20, y: 112, width: 68, height: 108, rows: 6, columns: 3 },
    { id: "cat-3", label: "CAT 3", color: "#F0C52F", x: 302, y: 112, width: 68, height: 108, rows: 6, columns: 3 },
    { id: "cat-2", label: "CAT 2", color: "#E95B9F", x: 30, y: 245, width: 92, height: 75, rows: 4, columns: 5 },
    { id: "cat-4", label: "CAT 4", color: "#42CE83", x: 149, y: 245, width: 92, height: 75, rows: 4, columns: 5 },
    { id: "cat-6", label: "CAT 6", color: "#F07842", x: 268, y: 245, width: 92, height: 75, rows: 4, columns: 5 },
    { id: "cat-5", label: "CAT 5", color: "#C34AE0", x: 65, y: 352, width: 260, height: 58, rows: 3, columns: 12 },
  ],
);

/* GELORA BUNG KARNO */

const GBK = createLayout(
  430,
  430,
  { x: 155, y: 174, width: 120, height: 72 },
  [
    { id: "vip-a", label: "VIP A", color: "#A18BEA", x: 158, y: 65, width: 114, height: 31, rows: 2, columns: 6 },
    { id: "vip-b", label: "VIP B", color: "#A18BEA", x: 326, y: 151, width: 34, height: 112, rows: 6, columns: 2 },
    { id: "vip-c", label: "VIP C", color: "#A18BEA", x: 158, y: 334, width: 114, height: 31, rows: 2, columns: 6 },
    { id: "vip-d", label: "VIP D", color: "#A18BEA", x: 70, y: 151, width: 34, height: 112, rows: 6, columns: 2 },
    { id: "p-a", label: "P-A", color: "#F18EAA", x: 125, y: 108, width: 180, height: 27, rows: 2, columns: 8 },
    { id: "p-b", label: "P-B", color: "#F18EAA", x: 292, y: 151, width: 25, height: 112, rows: 6, columns: 2 },
    { id: "p-c", label: "P-C", color: "#F18EAA", x: 125, y: 295, width: 180, height: 27, rows: 2, columns: 8 },
    { id: "p-d", label: "P-D", color: "#F18EAA", x: 113, y: 151, width: 25, height: 112, rows: 6, columns: 2 },

    ...Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      const x = 215 + Math.cos(angle) * 155;
      const y = 215 + Math.sin(angle) * 155;

      return {
        id: `section-${index + 1}`,
        label: `${index + 1}`,
        color: "#F0A51C",
        x: x - 19,
        y: y - 12,
        width: 38,
        height: 24,
        rows: 2,
        columns: 3,
      };
    }),

    ...Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      const x = 215 + Math.cos(angle) * 188;
      const y = 215 + Math.sin(angle) * 188;

      return {
        id: `section-${index + 1}a`,
        label: `${index + 1}A`,
        color: "#E94E83",
        x: x - 15,
        y: y - 10,
        width: 30,
        height: 20,
        rows: 2,
        columns: 2,
      };
    }),

    ...Array.from({ length: 12 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      const x = 215 + Math.cos(angle) * 218;
      const y = 215 + Math.sin(angle) * 218;

      return {
        id: `section-${index + 1}b`,
        label: `${index + 1}B`,
        color: "#E94E83",
        x: x - 11,
        y: y - 8,
        width: 22,
        height: 16,
        rows: 1,
        columns: 2,
      };
    }),
  ],
);

/* JAKARTA ARENA */

const ARENA = createLayout(
  430,
  430,
  { x: 145, y: 365, width: 140, height: 38 },
  [
    { id: "vip-squad", label: "VIP SQUAD", color: "#2879E8", x: 175, y: 260, width: 80, height: 30, rows: 2, columns: 4 },
    { id: "neo-city-1", label: "NEO 1", color: "#D4F52C", x: 78, y: 132, width: 116, height: 58, rows: 3, columns: 5 },
    { id: "neo-city-2", label: "NEO 2", color: "#D4F52C", x: 236, y: 132, width: 116, height: 58, rows: 3, columns: 5 },
    { id: "neo-city-3", label: "NEO 3", color: "#D4F52C", x: 78, y: 218, width: 92, height: 58, rows: 3, columns: 4 },
    { id: "neo-city-4", label: "NEO 4", color: "#D4F52C", x: 260, y: 218, width: 92, height: 58, rows: 3, columns: 4 },
    { id: "cat-1", label: "CAT 1", color: "#F36A27", x: 58, y: 68, width: 314, height: 32, rows: 2, columns: 14 },
    { id: "cat-2", label: "CAT 2", color: "#C52B38", x: 35, y: 307, width: 360, height: 32, rows: 2, columns: 16 },
    { id: "cat-3", label: "CAT 3", color: "#8551B8", x: 22, y: 160, width: 34, height: 116, rows: 6, columns: 2 },
    { id: "cat-3", label: "CAT 3", color: "#8551B8", x: 374, y: 160, width: 34, height: 116, rows: 6, columns: 2 },
    { id: "cat-4", label: "CAT 4", color: "#E77DBB", x: 62, y: 110, width: 28, height: 180, rows: 8, columns: 2 },
    { id: "cat-4", label: "CAT 4", color: "#E77DBB", x: 340, y: 110, width: 28, height: 180, rows: 8, columns: 2 },
    { id: "cat-5", label: "CAT 5", color: "#159C55", x: 100, y: 35, width: 230, height: 23, rows: 1, columns: 12 },
  ],
);

const LAYOUTS: Record<VenueKey, VenueLayout> = {
  jis: JIS,
  gbk: GBK,
  arena: ARENA,
};

export const getVenueLayout = (venue: VenueKey) => LAYOUTS[venue];

export const getZoneSeat = (
  layout: VenueLayout,
  catId: string,
): MapSeat | null => {
  const seats = layout.seats.filter((seat) => seat.catId === catId);
  return seats[Math.floor(seats.length / 2)] ?? null;
};

function VenueBackdrop({ venue }: { venue: VenueKey }) {
  if (venue === "jis") {
    return (
      <>
        <Ellipse cx="195" cy="235" rx="184" ry="218" fill="#151923" stroke="#303849" strokeWidth="9" />
        <Ellipse cx="195" cy="235" rx="165" ry="198" fill="#10141D" stroke="#596174" strokeWidth="2" />
        <Ellipse cx="195" cy="235" rx="130" ry="158" fill="#17251F" stroke="#35483D" strokeWidth="2" />
        <Ellipse cx="195" cy="235" rx="105" ry="132" fill="#20382B" stroke="#49634F" strokeWidth="1.5" />
        <Path d="M95 235 Q195 180 295 235 Q195 290 95 235Z" fill="#263F30" opacity={0.7} />
        <SvgText x="195" y="238" fill="#A6B9A6" fontSize="9" textAnchor="middle" letterSpacing="2">FIELD</SvgText>
      </>
    );
  }

  if (venue === "gbk") {
    return (
      <>
        <Ellipse cx="215" cy="215" rx="205" ry="205" fill="#151923" stroke="#303849" strokeWidth="10" />
        <Ellipse cx="215" cy="215" rx="183" ry="183" fill="#10141D" stroke="#596174" strokeWidth="2" />
        <Ellipse cx="215" cy="215" rx="130" ry="130" fill="#17251F" stroke="#35483D" strokeWidth="2" />
        <Ellipse cx="215" cy="215" rx="104" ry="104" fill="#20382B" stroke="#49634F" strokeWidth="1.5" />
        <Path d="M130 215 Q215 165 300 215 Q215 265 130 215Z" fill="#263F30" opacity={0.7} />
        <SvgText x="215" y="218" fill="#A6B9A6" fontSize="9" textAnchor="middle" letterSpacing="2">FIELD</SvgText>
      </>
    );
  }

  return (
    <>
      <Rect x="12" y="12" width="406" height="406" rx="56" fill="#151923" stroke="#303849" strokeWidth="9" />
      <Rect x="30" y="30" width="370" height="370" rx="44" fill="#10141D" stroke="#596174" strokeWidth="2" />
      <Rect x="65" y="65" width="300" height="300" rx="32" fill="#17251F" stroke="#35483D" strokeWidth="2" />
      <Rect x="105" y="105" width="220" height="220" rx="24" fill="#20382B" stroke="#49634F" strokeWidth="1.5" />
      <SvgText x="215" y="220" fill="#A6B9A6" fontSize="9" textAnchor="middle" letterSpacing="2">ARENA FLOOR</SvgText>
    </>
  );
}

export function VenueMapSvg({
  venue,
  categories,
  selectedId,
  selectedSeat,
  onSelect,
}: {
  venue: VenueKey;
  categories: { id: string }[];
  selectedId: string | null;
  selectedSeat: MapSeat | null;
  onSelect: (categoryId: string, seat?: MapSeat) => void;
}) {
  const layout = getVenueLayout(venue);

  const categoryIds = useMemo(
    () => new Set(categories.map((category) => category.id)),
    [categories],
  );

  const zones = layout.zones.filter((zone) => categoryIds.has(zone.id));
  const seats = layout.seats.filter((seat) => categoryIds.has(seat.catId));

  return (
    <View>
      <View style={{ width: "100%", aspectRatio: layout.width / layout.height }}>
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
        >
          <Defs>
            <LinearGradient id="mapBg" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#11131B" />
              <Stop offset="1" stopColor="#08090D" />
            </LinearGradient>
          </Defs>

          <Rect
            x="0"
            y="0"
            width={layout.width}
            height={layout.height}
            rx="24"
            fill="url(#mapBg)"
          />

          <VenueBackdrop venue={venue} />

          {zones.map((zone, index) => {
            const selected = selectedId === zone.id;

            return (
              <G key={`${zone.id}-${index}`}>
                <Rect
                  x={zone.x}
                  y={zone.y}
                  width={zone.width}
                  height={zone.height}
                  rx="7"
                  fill={zone.color}
                  fillOpacity={selected ? 0.72 : 0.30}
                  stroke={selected ? "#FFFFFF" : zone.color}
                  strokeWidth={selected ? 2.5 : 1}
                  onPress={() => onSelect(zone.id)}
                />

                <SvgText
                  x={zone.x + zone.width / 2}
                  y={zone.y + zone.height / 2 + 3}
                  fill="#FFFFFF"
                  fontSize={zone.width < 40 ? 6 : 8}
                  fontWeight="bold"
                  textAnchor="middle"
                  onPress={() => onSelect(zone.id)}
                >
                  {zone.label}
                </SvgText>
              </G>
            );
          })}

          {seats.map((seat, index) => {
            const selected =
              selectedSeat?.catId === seat.catId &&
              selectedSeat?.x === seat.x &&
              selectedSeat?.y === seat.y;

            return (
              <Circle
                key={`${seat.catId}-${index}`}
                cx={seat.x}
                cy={seat.y}
                r={selected ? 4 : 2.2}
                fill={selected ? GOLD : "#FFFFFF"}
                fillOpacity={selected ? 1 : 0.78}
                stroke={selected ? "#FFFFFF" : "transparent"}
                strokeWidth={1}
                onPress={() => onSelect(seat.catId, seat)}
              />
            );
          })}

          <Rect
            x={layout.stage.x}
            y={layout.stage.y}
            width={layout.stage.width}
            height={layout.stage.height}
            rx="8"
            fill="#4A3A19"
            stroke={GOLD}
            strokeWidth="1.5"
          />

          <SvgText
            x={layout.stage.x + layout.stage.width / 2}
            y={layout.stage.y + layout.stage.height / 2 + 4}
            fill="#F5D77A"
            fontSize="11"
            fontWeight="bold"
            textAnchor="middle"
          >
            STAGE
          </SvgText>
        </Svg>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: GOLD }]} />
          <Text style={styles.legendText}>Stage</Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: WHITE }]} />
          <Text style={styles.legendText}>Seat</Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: "#48D597" }]} />
          <Text style={styles.legendText}>Available</Text>
        </View>
      </View>

      <Text style={styles.disclaimer}>
        Illustrative seating layout. Actual concert configurations may differ.
      </Text>
    </View>
  );
}

/* ---------- 3D Stage View ---------- */

const buildStageHtml = (layout: VenueLayout, seat: MapSeat, venue: VenueKey) => {
  // 3D-only JIS arrangement. The 2D booking map and seat coordinates stay intact.
  // The stage is centered at the far end of the pitch; VIP is placed in front
  // of it, while the two large field seating blocks are shifted farther back.
  const jisZoneOffsets: Record<string, number> = {
    vip: 70,
    "festival-a": 50,
    "festival-b": 45,
  };

  const stage =
    venue === "jis"
      ? { ...layout.stage, x: 139, y: 105, width: 112, height: 34 }
      : layout.stage;

  const zones = layout.zones.map((z) => ({
    id: z.id,
    x: z.x,
    y: venue === "jis" ? z.y + (jisZoneOffsets[z.id] ?? 0) : z.y,
    width: z.width,
    height: z.height,
    color: z.color,
  }));

  const eyeOffset =
    venue === "jis" ? (jisZoneOffsets[seat.catId] ?? 0) : 0;

  const data = JSON.stringify({
    venue,
    width: layout.width,
    height: layout.height,
    stage,
    zones,
    eye: { x: seat.x, y: seat.y + eyeOffset, label: seat.label },
  });

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#05060a;touch-action:none;-webkit-user-select:none;user-select:none}
canvas{display:block;touch-action:none}
#vig{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,0.6) 100%)}
#tag{position:absolute;left:16px;top:14px;color:#F5D77A;font:700 11px Arial,sans-serif;letter-spacing:2px;pointer-events:none;text-shadow:0 1px 6px #000}
#tag small{display:block;color:#CFCFD6;font:600 11px Arial,sans-serif;letter-spacing:0.5px;margin-top:3px}
#hint{position:absolute;left:0;right:0;bottom:18px;text-align:center;color:#c9c9d1;font:12px Arial,sans-serif;pointer-events:none;transition:opacity .6s;text-shadow:0 1px 6px #000}
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
</head>
<body>
<div id="vig"></div>
<div id="tag">YOUR SEAT<small id="tagLabel"></small></div>
<div id="hint">Drag to look around · Pinch or scroll to zoom</div>
<script>
var D = ${data};

(function () {
  if (!window.THREE) {
    document.body.innerHTML = '<div style="color:#ddd;padding:24px;font:14px Arial">3D view requires an internet connection to load the 3D renderer.</div>';
    return;
  }

  var T = THREE;
  var V = D.venue;
  var S = 0.2;
  var W = D.width;
  var H = D.height;
  var CX = W / 2;
  var CY = H / 2;

  function wx(x) { return (x - CX) * S; }
  function wz(y) { return (y - CY) * S; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ----- venue geometry in meters ----- */

  var VG = {
    gbk: {
      outer: { t: "e", ax: 44.4, az: 44.4 },
      core: { t: "e", ax: 18, az: 18 },
      tread: 1.4, rise: 1.0, maxH: 26, facadeH: 30, canopyH: 32
    },
    jis: {
      outer: { t: "e", ax: 37.2, az: 44.4 },
      core: { t: "e", ax: 21, az: 26.4 },
      tread: 1.4, rise: 0.9, maxH: 22, facadeH: 30, canopyH: 28
    },
    arena: {
      outer: { t: "r", hx: 40, hz: 40, cz: 0 },
      core: { t: "r", hx: 22, hz: 28, cz: 6 },
      tread: 1.4, rise: 1.0, maxH: 20, facadeH: 26, canopyH: 26
    }
  }[V];

  var PR = {
    gbk:   { fog: 0x1a1f33, fogN: 160, fogF: 430, hemi: 1.0, sun: 1.0, floor: "grass", roof: "canopy", sky: true },
    jis:   { fog: 0x06080f, fogN: 110, fogF: 360, hemi: 0.45, sun: 0.0, floor: "grass", roof: "semi", sky: true },
    arena: { fog: 0x040405, fogN: 90,  fogF: 280, hemi: 0.3, sun: 0.0, floor: "wood", roof: "enclosed", sky: false }
  }[V];

  function insideOuter(x, z) {
    var o = VG.outer;
    if (o.t === "e") return (x * x) / (o.ax * o.ax) + (z * z) / (o.az * o.az) <= 1;
    return Math.abs(x) <= o.hx && Math.abs(z - o.cz) <= o.hz;
  }

  function coreDist(x, z) {
    var c = VG.core;
    if (c.t === "e") {
      var u = Math.sqrt((x * x) / (c.ax * c.ax) + (z * z) / (c.az * c.az));
      return u <= 1 ? 0 : (u - 1) * Math.min(c.ax, c.az);
    }
    var dx = Math.max(Math.abs(x) - c.hx, 0);
    var dz = Math.max(Math.abs(z - c.cz) - c.hz, 0);
    return Math.hypot(dx, dz);
  }

  // Height of the concrete bowl at a world point (stepped terraces)
  function bowlH(x, z) {
    if (!insideOuter(x, z)) return 0;
    var d = coreDist(x, z);
    var n = Math.floor(d / VG.tread);
    return Math.min(VG.maxH, n * VG.rise);
  }

  /* ----- renderer / scene / camera ----- */

  var renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  var scene = new T.Scene();
  scene.background = new T.Color(0x05060a);
  scene.fog = new T.Fog(PR.fog, PR.fogN, PR.fogF);

  var camera = new T.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1400);

  function makeTex(w, h, draw, rx, ry) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = 4;
    t.encoding = T.sRGBEncoding;
    return t;
  }

  /* ----- textures ----- */

  var grassTex = makeTex(256, 256, function (g, w, h) {
    g.fillStyle = "#2f6b35";
    g.fillRect(0, 0, w, h);
    for (var i = 0; i < 2500; i++) {
      g.fillStyle = Math.random() > 0.5 ? "rgba(70,130,60,0.5)" : "rgba(30,80,35,0.5)";
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 6, 6);

  var woodTex = makeTex(256, 256, function (g, w, h) {
    g.fillStyle = "#6b4a2b";
    g.fillRect(0, 0, w, h);
    for (var i = 0; i < h; i += 16) {
      g.fillStyle = "rgba(0,0,0," + (0.08 + Math.random() * 0.12) + ")";
      g.fillRect(0, i, w, 2);
    }
  }, 4, 4);

  var concreteTex = makeTex(256, 256, function (g, w, h) {
    g.fillStyle = "#2a2d36";
    g.fillRect(0, 0, w, h);
    for (var i = 0; i < 2000; i++) {
      var v = 36 + Math.floor(Math.random() * 22);
      g.fillStyle = "rgb(" + v + "," + v + "," + (v + 6) + ")";
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 8, 8);

  var deckTex = makeTex(256, 256, function (g, w, h) {
    g.fillStyle = "#0d0d12";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#16161e";
    for (var i = 0; i < w; i += 64) {
      for (var j = 0; j < h; j += 64) {
        if (((i + j) / 64) % 2 === 0) g.fillRect(i, j, 64, 64);
      }
    }
    g.strokeStyle = "#26262f";
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
  }, 1, 1);

  var ledTex = makeTex(512, 256, function (g, w, h) {
    var gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, "#1d0c38");
    gr.addColorStop(0.5, "#43146a");
    gr.addColorStop(1, "#0c2148");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (var i = 0; i < 18; i++) {
      g.fillStyle = "rgba(255,255,255," + (0.02 + Math.random() * 0.06) + ")";
      g.fillRect(Math.random() * w, 0, 10 + Math.random() * 50, h);
    }
    var rg = g.createRadialGradient(w / 2, h * 0.6, 10, w / 2, h * 0.6, w * 0.5);
    rg.addColorStop(0, "rgba(255,190,90,0.35)");
    rg.addColorStop(1, "rgba(255,190,90,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, w, h);
  }, 1, 1);

  var skyTex = makeTex(8, 512, function (g, w, h) {
    var gr = g.createLinearGradient(0, 0, 0, h);
    if (V === "jis") {
      gr.addColorStop(0, "#05070f");
      gr.addColorStop(0.6, "#141d33");
      gr.addColorStop(1, "#2b3350");
    } else {
      gr.addColorStop(0, "#0b1430");
      gr.addColorStop(0.5, "#3c4a78");
      gr.addColorStop(0.85, "#e7a57a");
      gr.addColorStop(1, "#f2c08e");
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }, 1, 1);

  /* ----- sky ----- */

  if (PR.sky) {
    var sky = new T.Mesh(
      new T.SphereGeometry(900, 32, 16),
      new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, fog: false })
    );
    scene.add(sky);
  }

  /* ----- lights ----- */

  scene.add(new T.HemisphereLight(0xbfd0ff, 0x1a1a20, PR.hemi));
  scene.add(new T.AmbientLight(0x303040, 0.35));

  if (PR.sun > 0) {
    var sun = new T.DirectionalLight(0xfff1dc, PR.sun);
    sun.position.set(60, 120, 40);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -60;
    sun.shadow.camera.right = 60;
    sun.shadow.camera.top = 60;
    sun.shadow.camera.bottom = -60;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 300;
    scene.add(sun);
    scene.add(sun.target);
  }

  /* ----- ground: bowl heightfield (continuous, no boxes under seats) ----- */

  var RMAX = 50;
  var hf = new T.PlaneGeometry(RMAX * 2, RMAX * 2, 150, 150);
  hf.rotateX(-Math.PI / 2);
  var hpos = hf.attributes.position;
  for (var hi = 0; hi < hpos.count; hi++) {
    hpos.setY(hi, bowlH(hpos.getX(hi), hpos.getZ(hi)));
  }
  hpos.needsUpdate = true;
  hf.computeVertexNormals();

  var concreteMat = new T.MeshStandardMaterial({ map: concreteTex, roughness: 0.92, metalness: 0.02 });
  var bowl = new T.Mesh(hf, concreteMat);
  bowl.receiveShadow = true;
  scene.add(bowl);

  /* ----- playing surface ----- */

  if (PR.floor === "grass") {
    var grass = new T.Mesh(
      new T.CircleGeometry(1, 96),
      new T.MeshStandardMaterial({ map: grassTex, roughness: 1 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.scale.set(VG.core.ax, VG.core.az, 1);
    grass.position.y = 0.05;
    grass.receiveShadow = true;
    scene.add(grass);
  } else {
    var wood = new T.Mesh(
      new T.PlaneGeometry(VG.core.hx * 2, VG.core.hz * 2),
      new T.MeshStandardMaterial({ map: woodTex, roughness: 0.6 })
    );
    wood.rotation.x = -Math.PI / 2;
    wood.position.set(0, 0.05, VG.core.cz);
    wood.receiveShadow = true;
    scene.add(wood);
  }

  /* ----- facade and roof per venue ----- */

  var facadeMat = new T.MeshStandardMaterial({
    color: V === "jis" ? 0x1a1f2a : 0x23262f,
    roughness: 0.85,
    metalness: 0.1,
    side: T.DoubleSide,
  });
  var steelMat = new T.MeshStandardMaterial({
    color: 0x3a4150,
    roughness: 0.4,
    metalness: 0.7,
    side: T.DoubleSide,
  });
  var roofMat = new T.MeshStandardMaterial({
    color: 0xb8c0cc,
    roughness: 0.5,
    metalness: 0.3,
    side: T.DoubleSide,
  });

  if (V === "arena") {
    var wallH = VG.facadeH;
    var wallDefs = [
      [0, wallH / 2, -40, 0, 80],
      [0, wallH / 2, 40, Math.PI, 80],
      [-40, wallH / 2, 0, Math.PI / 2, 80],
      [40, wallH / 2, 0, -Math.PI / 2, 80],
    ];
    wallDefs.forEach(function (w) {
      var wm = new T.Mesh(new T.PlaneGeometry(w[4], wallH), facadeMat);
      wm.position.set(w[0], w[1], w[2]);
      wm.rotation.y = w[3];
      scene.add(wm);
    });

    var ceil = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({ color: 0x0b0d13, roughness: 0.9, side: T.DoubleSide }));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = VG.facadeH;
    scene.add(ceil);

    // Lighting truss grid under the ceiling
    for (var tg = -2; tg <= 2; tg++) {
      var tr = new T.Mesh(new T.BoxGeometry(80, 0.4, 0.6), steelMat);
      tr.position.set(0, VG.facadeH - 2, tg * 14);
      scene.add(tr);
    }
  } else {
    var fa = VG.outer;
    var facade = new T.Mesh(new T.CylinderGeometry(1, 1, VG.facadeH, 128, 1, true), facadeMat);
    facade.scale.set(fa.ax, 1, fa.az);
    facade.position.y = VG.facadeH / 2;
    scene.add(facade);

    if (V === "gbk") {
      // Open-air: ring canopy over the upper tiers, sky visible in the middle
      var canopy = new T.Mesh(new T.RingGeometry(26, 50, 128), steelMat);
      canopy.rotation.x = -Math.PI / 2;
      canopy.position.y = VG.canopyH;
      scene.add(canopy);

      var cable = new T.Mesh(new T.TorusGeometry(44, 0.6, 8, 128), steelMat);
      cable.rotation.x = Math.PI / 2;
      cable.position.y = VG.canopyH;
      scene.add(cable);
    } else {
      // Semi-indoor: roof covers the stands, open oculus over the field
      var roof = new T.Mesh(new T.RingGeometry(0.55, 1.12, 128), roofMat);
      roof.rotation.x = -Math.PI / 2;
      roof.scale.set(fa.ax, fa.az, 1);
      roof.position.y = VG.canopyH;
      scene.add(roof);

      var rib = new T.Mesh(new T.TorusGeometry(1, 0.22, 8, 128), steelMat);
      rib.rotation.x = -Math.PI / 2;
      rib.scale.set(fa.ax * 0.8, fa.az * 0.8, 1);
      rib.position.y = VG.canopyH - 0.3;
      scene.add(rib);
    }
  }

  /* ----- stage ----- */

  var stageCX = wx(D.stage.x + D.stage.width / 2);
  var stageCZ = wz(D.stage.y + D.stage.height / 2);
  var sW = D.stage.width * S;
  var sD = Math.max(D.stage.height * S, 6);
  // JIS concert stage sits on the pitch, not on the stepped spectator bowl.
  var baseY = V === "jis" ? 0.08 : bowlH(stageCX, stageCZ);

  var stageG = new T.Group();
  stageG.position.set(stageCX, baseY, stageCZ);
  // Stage front (local +z) faces the venue center / audience
  stageG.rotation.y = Math.atan2(-stageCX, -stageCZ);
  scene.add(stageG);

  var sideMat = new T.MeshStandardMaterial({ color: 0x101116, roughness: 0.6, metalness: 0.2 });
  var deckMats = [
    sideMat, sideMat,
    new T.MeshStandardMaterial({ map: deckTex, roughness: 0.55, metalness: 0.1 }),
    sideMat, sideMat, sideMat
  ];
  var goldMat = new T.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.85 });
  var metalMat = new T.MeshStandardMaterial({ color: 0x2b2e38, roughness: 0.4, metalness: 0.8 });
  var blackMat = new T.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.7, metalness: 0.2 });

  function addBox(parent, w, h, d, mat, x, y, z, rx) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, mat, x, y, z, rx, rz) {
    var m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 16), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (rz) m.rotation.z = rz;
    m.castShadow = true;
    parent.add(m);
    return m;
  }

  // Skirt under the deck (hides any gap to the terraces)
  addBox(stageG, sW - 0.2, 12, sD - 0.2, blackMat, 0, -6, 0);

  // Deck
  addBox(stageG, sW, 1.4, sD, deckMats, 0, 0.7, 0);

  // Gold lip
  addBox(stageG, sW + 0.12, 0.1, 0.16, goldMat, 0, 1.42, sD / 2 + 0.04);
  addBox(stageG, sW + 0.12, 0.1, 0.16, goldMat, 0, 1.42, -sD / 2 - 0.04);
  addBox(stageG, 0.16, 0.1, sD, goldMat, sW / 2 + 0.04, 1.42, 0);
  addBox(stageG, 0.16, 0.1, sD, goldMat, -sW / 2 - 0.04, 1.42, 0);

  // Side steps
  [-1, 1].forEach(function (sd) {
    addBox(stageG, 1.6, 0.7, 2.4, blackMat, sd * (sW / 2 + 0.8), 0.35, sD / 2 - 1.2);
  });

  // LED backdrop
  var led = new T.Mesh(
    new T.PlaneGeometry(sW * 1.05, 9),
    new T.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0xffffff,
      emissiveMap: ledTex,
      emissiveIntensity: 0.9,
      roughness: 0.4,
    })
  );
  led.position.set(0, 5.6, -(sD / 2 + 0.35));
  stageG.add(led);

  // Trusses and towers
  var trussY = 9;
  var trussZs = [sD * 0.25, -sD * 0.25];
  trussZs.forEach(function (z) {
    addCyl(stageG, 0.16, 0.16, sW + 2.4, metalMat, 0, trussY, z, 0, Math.PI / 2);
  });
  [-1, 1].forEach(function (sx) {
    trussZs.forEach(function (z) {
      addCyl(stageG, 0.14, 0.14, trussY, metalMat, sx * (sW / 2 + 1.2), trussY / 2, z, 0, 0);
    });
    addCyl(stageG, 0.14, 0.14, sD * 0.5 + 0.4, metalMat, sx * (sW / 2 + 1.2), trussY, 0, Math.PI / 2, 0);
  });

  // Spotlights with visible beams
  var beamCols = [0xffe2b0, 0xbfd8ff, 0xff6fb5, 0x7fffe0, 0xffd27a, 0xb9a8ff];
  var beams = [];
  var fixtures = 6;
  var lightI = V === "gbk" ? 1.2 : 3.2;
  for (var k = 0; k < fixtures; k++) {
    var u = k / (fixtures - 1) - 0.5;
    var fx = u * sW * 0.9;
    var fz = trussZs[k % 2];
    var fy = trussY - 0.45;
    var col = beamCols[k];

    var F = new T.Vector3(fx, fy, fz);
    var Tg = new T.Vector3(fx * 0.6, 1.5, k % 2 ? -sD * 0.1 : sD * 0.1);
    var dirDown = new T.Vector3().subVectors(F, Tg).normalize();
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dirDown);

    var spot = new T.SpotLight(col, lightI, 80, 0.42, 0.55, 1.4);
    spot.position.copy(F);
    var tgt = new T.Object3D();
    tgt.position.copy(Tg);
    stageG.add(tgt);
    spot.target = tgt;
    stageG.add(spot);

    var head = new T.Mesh(new T.CylinderGeometry(0.2, 0.26, 0.5, 14), blackMat);
    head.position.copy(F);
    head.quaternion.copy(q);
    stageG.add(head);

    var lens = new T.Mesh(new T.SphereGeometry(0.15, 12, 12), new T.MeshBasicMaterial({ color: col }));
    lens.position.copy(F).addScaledVector(dirDown, -0.25);
    stageG.add(lens);

    var L = F.distanceTo(Tg);
    var bm = new T.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.06,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    });
    var beam = new T.Mesh(new T.CylinderGeometry(0.2, 2.6, L, 24, 1, true), bm);
    beam.position.copy(F).lerp(Tg, 0.5);
    beam.quaternion.copy(q);
    stageG.add(beam);
    beams.push({ m: bm, p: k * 1.7 });
  }

  // Monitor wedges and mic stands
  for (var mi = 0; mi < 4; mi++) {
    var mx = (mi - 1.5) * sW * 0.16;
    addBox(stageG, 0.9, 0.4, 0.55, blackMat, mx, 1.55, sD / 2 - 1.6, -0.35);
    addCyl(stageG, 0.015, 0.015, 1.6, metalMat, mx + 0.3, 2.2, sD / 2 - 0.9, 0, 0);
    var mic = new T.Mesh(new T.SphereGeometry(0.05, 10, 10), blackMat);
    mic.position.set(mx + 0.3, 3.0, sD / 2 - 0.9);
    stageG.add(mic);
  }

  // Line arrays and subwoofers
  [-1, 1].forEach(function (sd) {
    var sx = sd * (sW / 2 + 3.2);
    addBox(stageG, 1.6, 1.1, 1.5, blackMat, sx, 0.55, 0);
    for (var i = 0; i < 6; i++) {
      addBox(stageG, 1.3, 0.62, 1.2, blackMat, sx, 3.2 + i * 0.66, 0.2, -0.12);
    }
  });

  // Pit barrier
  var barZ = sD / 2 + 3.2;
  var barLen = sW + 10;
  addCyl(stageG, 0.035, 0.035, barLen, metalMat, 0, 1.05, barZ, 0, Math.PI / 2);
  for (var p = 0; p <= 10; p++) {
    var px2 = -barLen / 2 + (p * barLen) / 10;
    addCyl(stageG, 0.03, 0.03, 1.05, metalMat, px2, 0.525, barZ, 0, 0);
  }

  /* ----- seats ----- */

  var zoneRects = [];
  var zoneSeats = [];

  D.zones.forEach(function (zn) {
    var zx0 = wx(zn.x);
    var zx1 = wx(zn.x + zn.width);
    var zz0 = wz(zn.y);
    var zz1 = wz(zn.y + zn.height);
    var zw = zx1 - zx0;
    var zh = zz1 - zz0;
    var nx = Math.max(1, Math.floor(zw / 0.5));
    var nz = Math.max(1, Math.floor(zh / 0.52));
    var sx = zw / nx;
    var sz = zh / nz;

    for (var j = 0; j < nz; j++) {
      for (var i2 = 0; i2 < nx; i2++) {
        var seatX = zx0 + (i2 + 0.5) * sx;
        var seatZ = zz0 + (j + 0.5) * sz;

        // Keep the JIS stage footprint clear of rendered seating.
        if (
          V === "jis" &&
          Math.abs(seatX - stageCX) < sW / 2 + 1.1 &&
          Math.abs(seatZ - stageCZ) < sD / 2 + 1.1
        ) {
          continue;
        }

        zoneSeats.push({
          x: seatX,
          z: seatZ,
          row: j,
          color: zn.color,
        });
      }
    }

    zoneRects.push({ x0: zx0, x1: zx1, z0: zz0, z1: zz1 });
  });

  function inRects(x, z, rects, m) {
    for (var r = 0; r < rects.length; r++) {
      var rc = rects[r];
      if (x > rc.x0 - m && x < rc.x1 + m && z > rc.z0 - m && z < rc.z1 + m) return true;
    }
    return false;
  }

  // Dense, unbookable filler seats so the bowl looks full
  var fillSeats = [];
  var stepX = 0.7;
  var stepZ = 0.7;
  var FR = RMAX - 2;
  var stageHalfW = sW / 2 + 2;
  var stageHalfD = sD / 2 + 2;

  for (var gx = -FR; gx <= FR; gx += stepX) {
    for (var gz = -FR; gz <= FR; gz += stepZ) {
      if (!insideOuter(gx, gz)) continue;
      if (coreDist(gx, gz) <= 1.2) continue;
      if (inRects(gx, gz, zoneRects, 0.3)) continue;
      if (Math.abs(gx - stageCX) < stageHalfW && Math.abs(gz - stageCZ) < stageHalfD) continue;

      fillSeats.push({
        x: gx,
        z: gz,
        row: Math.round((gz + FR) / stepZ),
        color: 0x2a3040,
      });
    }
  }

  // Seat colors: Stadium GBK uses red and white rows, others use category colors
  function seatColorOf(s, isFill) {
    if (V === "gbk") return s.row % 2 === 0 ? 0xc8242b : 0xf1f1f1;
    if (isFill) return 0x2a3040;
    return parseInt(String(s.color).replace("#", ""), 16);
  }

  var matSeat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.05 });
  var matSeatDark = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.05 });

  var _eu = new T.Euler();
  var _qe = new T.Quaternion();
  var _cq = new T.Quaternion();
  var _cv = new T.Vector3();
  var _lv = new T.Vector3();
  var _one = new T.Vector3(1, 1, 1);
  var _C = new T.Matrix4();
  var _lm = new T.Matrix4();
  var _tmp = new T.Matrix4();
  var _col = new T.Color();

  function put(mesh, idx, lx, ly, lz, rx) {
    _eu.set(rx || 0, 0, 0);
    _qe.setFromEuler(_eu);
    _lv.set(lx, ly, lz);
    _lm.compose(_lv, _qe, _one);
    _tmp.multiplyMatrices(_C, _lm);
    mesh.setMatrixAt(idx, _tmp);
  }

  function buildSet(list, withArms, isFill) {
    var n = list.length;
    var cush = new T.InstancedMesh(new T.BoxGeometry(0.46, 0.09, 0.44), matSeat, n);
    var back = new T.InstancedMesh(new T.BoxGeometry(0.46, 0.52, 0.07), matSeatDark, n);
    var stem = new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.028, 0.45, 6), metalMat, n);
    var arms = null;
    var foot = null;

    if (withArms) {
      arms = new T.InstancedMesh(new T.BoxGeometry(0.05, 0.04, 0.36), metalMat, n * 2);
      foot = new T.InstancedMesh(new T.CylinderGeometry(0.13, 0.13, 0.02, 10), metalMat, n);
    }

    [cush, back, stem].concat(arms ? [arms, foot] : []).forEach(function (m) {
      m.frustumCulled = false;
      scene.add(m);
    });

    for (var i = 0; i < n; i++) {
      var s = list[i];
      var y = bowlH(s.x, s.z);
      var dx = stageCX - s.x;
      var dz = stageCZ - s.z;
      var yaw = Math.atan2(dx, dz);

      _cq.setFromEuler(_eu.set(0, yaw, 0));
      _cv.set(s.x, y, s.z);
      _C.compose(_cv, _cq, _one);

      put(cush, i, 0, 0.5, 0, 0);
      put(back, i, 0, 0.8, -0.2, -0.15);
      put(stem, i, 0, 0.225, 0, 0);

      if (withArms) {
        put(arms, i * 2, -0.25, 0.6, -0.02, 0);
        put(arms, i * 2 + 1, 0.25, 0.6, -0.02, 0);
        put(foot, i, 0, 0.01, 0, 0);
      }

      var c = seatColorOf(s, isFill);
      _col.set(c);
      cush.setColorAt(i, _col);
      _col.set(c).multiplyScalar(0.8);
      back.setColorAt(i, _col);
    }

    [cush, back, stem].concat(arms ? [arms, foot] : []).forEach(function (m) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });

    return { cush: cush, back: back };
  }

  // Build zone seats first (bookable, full chair), then filler (no arms, lighter)
  var zoneSet = buildSet(zoneSeats, true, false);
  buildSet(fillSeats, false, true);

  /* ----- your seat ----- */

  var ex = wx(D.eye.x);
  var ez = wz(D.eye.y);
  var eyeIdx = -1;
  var bestD = Infinity;
  for (var e = 0; e < zoneSeats.length; e++) {
    var dd = Math.hypot(zoneSeats[e].x - ex, zoneSeats[e].z - ez);
    if (dd < bestD) {
      bestD = dd;
      eyeIdx = e;
    }
  }

  var eyeSeat = eyeIdx >= 0 ? zoneSeats[eyeIdx] : { x: ex, z: ez };
  var eyeFloor = bowlH(eyeSeat.x, eyeSeat.z);

  if (eyeIdx >= 0) {
    zoneSet.cush.setColorAt(eyeIdx, new T.Color(0xd4af37));
    zoneSet.back.setColorAt(eyeIdx, new T.Color(0x9c7f22));
    zoneSet.cush.instanceColor.needsUpdate = true;
    zoneSet.back.instanceColor.needsUpdate = true;
  }

  var ring = new T.Mesh(
    new T.RingGeometry(0.26, 0.34, 40),
    new T.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      side: T.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(eyeSeat.x, eyeFloor + 0.57, eyeSeat.z);
  scene.add(ring);

  var tagLabel = document.getElementById("tagLabel");
  if (tagLabel) tagLabel.textContent = D.eye.label || "";

  /* ----- camera ----- */

  // Raise the viewpoint to a natural standing/sitting eye level and move
  // slightly forward from the selected chair so its back does not fill the view.
  var towardStage = new T.Vector3(
    stageCX - eyeSeat.x,
    0,
    stageCZ - eyeSeat.z
  );

  if (towardStage.lengthSq() > 0) towardStage.normalize();

  var eyeWorld = new T.Vector3(
    eyeSeat.x + towardStage.x * 0.35,
    eyeFloor + 1.65,
    eyeSeat.z + towardStage.z * 0.35
  );
  var targetWorld = new T.Vector3(stageCX, baseY + 2.5, stageCZ);

  var dX = targetWorld.x - eyeWorld.x;
  var dZ = targetWorld.z - eyeWorld.z;
  var baseYaw = Math.atan2(dX, dZ);
  var basePitch = Math.atan2(targetWorld.y - eyeWorld.y, Math.hypot(dX, dZ));

  var yaw = 0;
  var pitch = 0;
  var vy = 0;
  var vp = 0;
  var fov = 62;
  var pointers = new Map();
  var pinch0 = 0;
  var fov0 = 62;
  var lastX = 0;
  var lastY = 0;

  function setFov(v) {
    fov = clamp(v, 28, 90);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  setFov(62);

  function updateCamera() {
    var a = baseYaw + yaw;
    var v = basePitch + pitch;
    camera.position.copy(eyeWorld);
    camera.lookAt(
      eyeWorld.x + Math.sin(a) * Math.cos(v) * 100,
      eyeWorld.y + Math.sin(v) * 100,
      eyeWorld.z + Math.cos(a) * Math.cos(v) * 100
    );
  }

  var el = renderer.domElement;
  var hint = document.getElementById("hint");

  function hideHint() {
    if (hint) hint.style.opacity = "0";
  }

  el.addEventListener("pointerdown", function (ev) {
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pointers.size === 2) {
      var ps = Array.from(pointers.values());
      pinch0 = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      fov0 = fov;
    }
    lastX = ev.clientX;
    lastY = ev.clientY;
    vy = 0;
    vp = 0;
    hideHint();
  });

  el.addEventListener("pointermove", function (ev) {
    if (!pointers.has(ev.pointerId)) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (pointers.size >= 2) {
      var ps = Array.from(pointers.values());
      var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      if (pinch0 > 0) setFov(fov0 * pinch0 / Math.max(d, 1));
      return;
    }

    var dx = ev.clientX - lastX;
    var dy = ev.clientY - lastY;
    lastX = ev.clientX;
    lastY = ev.clientY;

    vy = -dx * 0.0045;
    vp = dy * 0.0035;
    yaw += vy;
    pitch = clamp(pitch + vp, -0.9, 0.7);
  });

  function release(ev) {
    pointers.delete(ev.pointerId);
    if (pointers.size < 2) pinch0 = 0;
    if (pointers.size === 1) {
      var p0 = Array.from(pointers.values())[0];
      lastX = p0.x;
      lastY = p0.y;
    }
  }

  el.addEventListener("pointerup", release);
  el.addEventListener("pointercancel", release);

  el.addEventListener(
    "wheel",
    function (ev) {
      ev.preventDefault();
      setFov(fov + ev.deltaY * 0.03);
    },
    { passive: false }
  );

  window.addEventListener("resize", function () {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  setTimeout(hideHint, 5000);

  /* ----- loop ----- */

  var clock = new T.Clock();

  function frame() {
    requestAnimationFrame(frame);

    var t = clock.getElapsedTime();

    if (pointers.size === 0) {
      yaw += vy;
      pitch = clamp(pitch + vp, -0.9, 0.7);
      vy *= 0.92;
      vp *= 0.92;
    }

    for (var b = 0; b < beams.length; b++) {
      beams[b].m.opacity = 0.05 + 0.03 * Math.sin(t * 1.4 + beams[b].p);
    }

    var pulse = Math.sin(t * 2.6);
    ring.scale.setScalar(1 + 0.12 * pulse);
    ring.material.opacity = 0.45 + 0.25 * pulse;

    updateCamera();
    renderer.render(scene, camera);
  }

  frame();
})();
</script>
</body>
</html>`;
};

export function StageView3D({
  layout,
  seat,
  venue,
}: {
  layout: VenueLayout;
  seat: MapSeat;
  venue: VenueKey;
}) {
  const html = useMemo(
    () => buildStageHtml(layout, seat, venue),
    [layout, seat, venue],
  );

  return (
    <WebView
      source={{ html }}
      originWhitelist={["*"]}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      style={{ flex: 1, backgroundColor: "#05060a" }}
    />
  );
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    color: MUTED,
    fontSize: 10,
    fontWeight: "600",
  },
  disclaimer: {
    color: MUTED,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 14,
    textAlign: "center",
  },
});