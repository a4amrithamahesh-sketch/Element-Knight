import { GAME_STATES } from '../gameState.js';
import { WEAPONS } from '../weapons.js';

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0));
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export class HUD {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.hudEl = document.getElementById('hud');
    this.weaponBarEl = document.getElementById('weapon-bar');
    this.healthFillEl = document.getElementById('hud-health-fill');
    this.healthTextEl = document.getElementById('hud-health-text');
    this.levelEl = document.getElementById('hud-level');
    this.levelTitleEl = document.getElementById('hud-level-title');
    this.weaponEl = document.getElementById('hud-weapon');
    this.enemiesEl = document.getElementById('hud-enemies');
    this.scoreEl = document.getElementById('hud-score');
    this.timerEl = document.getElementById('hud-timer');
    this.dashFillEl = document.getElementById('hud-dash-fill');

    this.bossWrapEl = document.getElementById('boss-bar-wrap');
    this.bossNameEl = document.getElementById('boss-name');
    this.bossElemEl = document.getElementById('boss-element-tag');
    this.bossFillEl = document.getElementById('boss-health-fill');

    this.bannerEl = document.getElementById('arena-banner');
    this.bannerTextEl = document.getElementById('arena-banner-text');
    this.muteBtn = document.getElementById('btn-mute');

    this.weaponButtons = Array.from(document.querySelectorAll('.weapon-btn'));
    for (const btn of this.weaponButtons) {
      btn.addEventListener('click', () => {
        const wId = btn.dataset.weapon;
        if (wId) this.callbacks.onSelectWeapon?.(wId);
      });
    }

    document.getElementById('btn-pause')?.addEventListener('click', () => {
      this.callbacks.onTogglePause?.();
    });
    document.getElementById('btn-restart-hud')?.addEventListener('click', () => {
      this.callbacks.onRestart?.();
    });
    this.muteBtn?.addEventListener('click', () => {
      this.callbacks.onToggleMute?.();
    });
  }

  syncVisibility(state) {
    const showHud =
      state === GAME_STATES.PLAYING ||
      state === GAME_STATES.PAUSED ||
      state === GAME_STATES.LEVEL_COMPLETE ||
      state === GAME_STATES.GAME_OVER;
    this.hudEl?.classList.toggle('hidden', !showHud);
    this.weaponBarEl?.classList.toggle('hidden', state !== GAME_STATES.PLAYING && state !== GAME_STATES.PAUSED);
    if (!showHud) this.setBanner('', false);
  }

  setMuted(muted) {
    if (this.muteBtn) {
      this.muteBtn.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    }
  }

  setBanner(text, visible) {
    if (!this.bannerEl || !this.bannerTextEl) return;
    this.bannerTextEl.textContent = text;
    this.bannerEl.classList.toggle('hidden', !visible || !text);
  }

  update(snapshot) {
    if (!snapshot) return;
    const hpPct = Math.max(0, Math.min(100, (snapshot.hp / snapshot.maxHp) * 100));
    if (this.healthFillEl) this.healthFillEl.style.width = `${hpPct}%`;
    if (this.healthTextEl) this.healthTextEl.textContent = `${Math.ceil(snapshot.hp)} / ${snapshot.maxHp}`;
    if (this.levelEl) this.levelEl.textContent = `${snapshot.levelId} / 10`;
    if (this.levelTitleEl) this.levelTitleEl.textContent = snapshot.levelName || '';
    if (this.enemiesEl) this.enemiesEl.textContent = String(snapshot.enemyCount);
    if (this.scoreEl) this.scoreEl.textContent = String(snapshot.score);
    if (this.timerEl) this.timerEl.textContent = formatTime(snapshot.elapsedTime);
    if (this.dashFillEl) this.dashFillEl.style.width = `${Math.round((snapshot.dashReadyRatio ?? 1) * 100)}%`;

    const weapon = WEAPONS[snapshot.activeWeapon] || WEAPONS.fire;
    if (this.weaponEl) {
      this.weaponEl.textContent = weapon.name;
      this.weaponEl.className = `hud-value weapon-badge ${weapon.id}`;
    }

    for (const btn of this.weaponButtons) {
      btn.classList.toggle('active', btn.dataset.weapon === weapon.id);
    }

    if (this.bossWrapEl) {
      if (snapshot.boss) {
        this.bossWrapEl.classList.remove('hidden');
        if (this.bossNameEl) this.bossNameEl.textContent = snapshot.boss.name;
        if (this.bossElemEl) {
          this.bossElemEl.textContent = `${snapshot.boss.element.toUpperCase()} (Weak: ${snapshot.boss.weakness.toUpperCase()})`;
        }
        if (this.bossFillEl) {
          const bossPct = Math.max(0, Math.min(100, (snapshot.boss.hp / snapshot.boss.maxHp) * 100));
          this.bossFillEl.style.width = `${bossPct}%`;
        }
      } else {
        this.bossWrapEl.classList.add('hidden');
      }
    }
  }
}
