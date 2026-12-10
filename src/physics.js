/**
 * Physics simulation for lightweight energy tokens on quarry ledges.
 */

const GRAVITY = 680;
const GROUND_DRAG = 5.5;
const AIR_DRAG = 0.8;

/**
 * Checks whether a point (e.g. a token) sits inside the leeward wind shadow
 * of an intact obsidian/cleavage obstacle, wind guard, or upright reflector.
 */
export function isPositionInWindShadow(
  px,
  py,
  radius,
  windDir,
  obstacles = [],
  reflectors = [],
  maxShadowDist = 230
) {
  if (windDir === 0) return false;
  const top = py - radius * 0.85;
  const bottom = py + radius * 0.85;

  for (const obs of obstacles) {
    if (obs.shattered) continue;
    if (obs.y > bottom || obs.y + obs.h < top) continue;

    if (windDir > 0) {
      const dist = px - (obs.x + obs.w);
      if (dist >= -8 && dist <= maxShadowDist) return true;
    } else {
      const dist = obs.x - px;
      if (dist >= -8 && dist <= maxShadowDist) return true;
    }
  }

  for (const ref of reflectors) {
    const b = ref.getWindShieldBounds();
    const verticalSpan = b.maxY - b.minY;
    // Flat horizontal mirrors do not block horizontal wind; upright guards/mirrors do
    if (verticalSpan < 26) continue;
    if (b.minY > bottom || b.maxY < top) continue;

    if (windDir > 0) {
      const dist = px - b.x;
      if (dist >= -8 && dist <= maxShadowDist) return true;
    } else {
      const dist = b.x - px;
      if (dist >= -8 && dist <= maxShadowDist) return true;
    }
  }

  return false;
}

export function isTokenWindShielded(token, windForce, obstacles, reflectors) {
  if (Math.abs(windForce) < 1) return false;
  const windDir = windForce > 0 ? 1 : -1;
  return isPositionInWindShadow(
    token.x,
    token.y,
    token.radius,
    windDir,
    obstacles,
    reflectors
  );
}

export function stepTokenPhysics({
  tokens = [],
  platforms = [],
  obstacles = [],
  reflectors = [],
  windForce = 0,
  dt = 0.016,
  worldHeight = 700,
  shieldChecker = isTokenWindShielded,
}) {
  const lostTokens = [];

  for (const tok of tokens) {
    tok.justLost = false;
    if (!tok.alive) continue;

    tok.shielded = shieldChecker(tok, windForce, obstacles, reflectors);

    // Wind force applies only if not shielded
    const effectiveWind = tok.shielded ? 0 : windForce;
    tok.vx += (effectiveWind / tok.mass) * dt;

    // Gravity
    tok.vy += GRAVITY * dt;

    // Damping
    const drag = tok.grounded ? GROUND_DRAG : AIR_DRAG;
    tok.vx *= Math.max(0, 1 - drag * dt);

    const prevY = tok.y;
    tok.x += tok.vx * dt;
    tok.y += tok.vy * dt;
    tok.grounded = false;
    tok.nearEdge = false;

    // Platform top landings
    for (const plat of platforms) {
      const withinX = tok.x + tok.radius * 0.45 >= plat.x && tok.x - tok.radius * 0.45 <= plat.x + plat.w;
      const wasAbove = prevY + tok.radius <= plat.y + 8;
      const nowAtTop = tok.y + tok.radius >= plat.y && tok.y - tok.radius <= plat.y + plat.h;

      if (withinX && wasAbove && nowAtTop && tok.vy >= 0) {
        tok.y = plat.y - tok.radius;
        tok.vy = 0;
        tok.grounded = true;

        const distLeft = tok.x - plat.x;
        const distRight = plat.x + plat.w - tok.x;
        if (Math.min(distLeft, distRight) < 22) {
          tok.nearEdge = true;
        }
      }
    }

    // Horizontal collision with solid obstacles & non-shattered cleavage planes
    for (const obs of obstacles) {
      if (obs.shattered) continue;
      if (tok.y + tok.radius > obs.y + 2 && tok.y - tok.radius < obs.y + obs.h - 2) {
        if (tok.x + tok.radius > obs.x && tok.x - tok.radius < obs.x + obs.w) {
          const overlapLeft = tok.x + tok.radius - obs.x;
          const overlapRight = obs.x + obs.w - (tok.x - tok.radius);
          if (overlapLeft < overlapRight) {
            tok.x = obs.x - tok.radius;
            if (tok.vx > 0) tok.vx = 0;
          } else {
            tok.x = obs.x + obs.w + tok.radius;
            if (tok.vx < 0) tok.vx = 0;
          }
        }
      }
    }

    // Horizontal collision with wind guards / low reflectors on ledges
    for (const ref of reflectors) {
      if (ref.kind !== 'guard') continue;
      const b = ref.getWindShieldBounds();
      if (tok.y + tok.radius > b.minY && tok.y - tok.radius < b.maxY) {
        if (tok.x + tok.radius > b.minX && tok.x - tok.radius < b.maxX) {
          const overlapLeft = tok.x + tok.radius - b.minX;
          const overlapRight = b.maxX - (tok.x - tok.radius);
          if (overlapLeft < overlapRight) {
            tok.x = b.minX - tok.radius;
            if (tok.vx > 0) tok.vx = 0;
          } else {
            tok.x = b.maxX + tok.radius;
            if (tok.vx < 0) tok.vx = 0;
          }
        }
      }
    }

    // World side bounds clamp? No, let tokens fall off screen edges if unguarded chasm, or clamp outer quarry walls if specified
    if (tok.y - tok.radius > worldHeight + 20 || tok.x < -40 || tok.x > 1240) {
      tok.alive = false;
      tok.justLost = true;
      lostTokens.push(tok);
    }
  }

  return lostTokens;
}
