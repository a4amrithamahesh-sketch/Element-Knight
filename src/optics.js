/**
 * Real 2D geometric optics engine for Obsidian Catoptric.
 * Computes ray intersections with parabolic reflectors, rectangles, and circular receivers.
 */

export function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

export function normalize(v) {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-9) return { x: 1, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

export function reflectVector(dir, normal) {
  const d = dot(dir, normal);
  return normalize({
    x: dir.x - 2 * d * normal.x,
    y: dir.y - 2 * d * normal.y,
  });
}

/**
 * Intersect ray (origin + t * dir, t > minT) with a parabolic or flat reflector.
 * Surface in local (u, v): v(u) = curvature * u^2, u in [-length/2, length/2].
 */
export function intersectRayReflector(origin, dir, reflector, minT = 1.5) {
  const n = reflector.getNormal();
  const tVec = reflector.getTangent();
  const half = reflector.length / 2;
  const k = reflector.curvature || 0;

  const dx = origin.x - reflector.x;
  const dy = origin.y - reflector.y;

  const ou = dx * tVec.x + dy * tVec.y;
  const ov = dx * n.x + dy * n.y;
  const du = dir.x * tVec.x + dir.y * tVec.y;
  const dv = dir.y * n.y + dir.x * n.x;

  // Solve k * (ou + t * du)^2 = ov + t * dv
  const a = k * du * du;
  const b = 2 * k * ou * du - dv;
  const c = k * ou * ou - ov;

  const candidates = [];
  if (Math.abs(a) < 1e-9) {
    if (Math.abs(b) > 1e-9) {
      candidates.push(-c / b);
    }
  } else {
    const disc = b * b - 4 * a * c;
    if (disc >= 0) {
      const sq = Math.sqrt(disc);
      candidates.push((-b - sq) / (2 * a), (-b + sq) / (2 * a));
    }
  }

  let best = null;
  for (const tHit of candidates) {
    if (!Number.isFinite(tHit) || tHit <= minT) continue;
    const uHit = ou + tHit * du;
    if (Math.abs(uHit) > half) continue;

    if (!best || tHit < best.t) {
      const localNormal = normalize({
        x: n.x - 2 * k * uHit * tVec.x,
        y: n.y - 2 * k * uHit * tVec.y,
      });

      best = {
        t: tHit,
        x: origin.x + tHit * dir.x,
        y: origin.y + tHit * dir.y,
        u: uHit,
        normal: localNormal,
      };
    }
  }

  return best;
}

/**
 * Slab ray-AABB intersection for obsidian walls, glass obstacles, and platforms.
 */
export function intersectRayRect(origin, dir, rect, minT = 1.0) {
  const { x, y, w, h } = rect;
  const invX = Math.abs(dir.x) > 1e-9 ? 1 / dir.x : Infinity;
  const invY = Math.abs(dir.y) > 1e-9 ? 1 / dir.y : Infinity;

  const t1 = (x - origin.x) * invX;
  const t2 = (x + w - origin.x) * invX;
  const t3 = (y - origin.y) * invY;
  const t4 = (y + h - origin.y) * invY;

  const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
  const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

  if (tmax < 0 || tmin > tmax) return null;

  const tHit = tmin >= minT ? tmin : tmax >= minT ? tmax : -1;
  if (tHit < minT) return null;

  return {
    t: tHit,
    x: origin.x + tHit * dir.x,
    y: origin.y + tHit * dir.y,
  };
}

/**
 * Intersect ray with a circular receiver aperture.
 */
export function intersectRayCircle(origin, dir, cx, cy, radius, minT = 1.0) {
  const fx = origin.x - cx;
  const fy = origin.y - cy;
  const b = 2 * (fx * dir.x + fy * dir.y);
  const c = fx * fx + fy * fy - radius * radius;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;

  const sq = Math.sqrt(disc);
  const t1 = (-b - sq) / 2;
  const t2 = (-b + sq) / 2;
  const tHit = t1 >= minT ? t1 : t2 >= minT ? t2 : -1;
  if (tHit < minT) return null;

  return {
    t: tHit,
    x: origin.x + tHit * dir.x,
    y: origin.y + tHit * dir.y,
  };
}

/**
 * Intersect ray with world viewport bounds [0..width, 0..height].
 */
export function intersectRayBounds(origin, dir, width, height) {
  let minT = Infinity;
  if (dir.x > 1e-9) minT = Math.min(minT, (width - origin.x) / dir.x);
  else if (dir.x < -1e-9) minT = Math.min(minT, (0 - origin.x) / dir.x);

  if (dir.y > 1e-9) minT = Math.min(minT, (height - origin.y) / dir.y);
  else if (dir.y < -1e-9) minT = Math.min(minT, (0 - origin.y) / dir.y);

  if (!Number.isFinite(minT) || minT < 0) minT = 1500;
  return {
    t: minT,
    x: origin.x + minT * dir.x,
    y: origin.y + minT * dir.y,
  };
}
