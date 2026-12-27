import './styles/tokens.css';
import './styles/base.css';
import './styles/envelope.css';
import './styles/invitation.css';

import { weddingConfig } from './config/wedding.config';
import { createEnvelopeStateMachine } from './core/envelope-state';
import { parseGuestName } from './core/guest';
import { PetalCanvasEngine } from './motion/petal-engine';
import { initScrollReveals } from './motion/scroll-reveal';
import { createEnvelopeStage } from './ui/envelope-stage';
import { createInvitationView } from './ui/invitation-view';

function bootstrap(): void {
  const root = document.getElementById('app');
  if (!root) {
    return;
  }

  const guestName = parseGuestName(window.location.search, weddingConfig.defaultGuestTitle);
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stateMachine = createEnvelopeStateMachine('sealed');
  document.body.dataset.stage = 'sealed';

  const petalCanvas = document.createElement('canvas');
  petalCanvas.className = 'petal-canvas';
  petalCanvas.setAttribute('aria-hidden', 'true');

  const petalEngine = new PetalCanvasEngine(
    petalCanvas,
    reducedMotionQuery.matches,
    weddingConfig.assets.petalSprites
  );

  const controlsBar = document.createElement('div');
  controlsBar.className = 'controls-bar';
  controlsBar.setAttribute('role', 'region');
  controlsBar.setAttribute('aria-label', 'Tùy chỉnh hiệu ứng thiệp cưới');

  const togglePetalsBtn = document.createElement('button');
  togglePetalsBtn.type = 'button';
  togglePetalsBtn.className = 'control-pill';

  const syncPetalLabel = (): void => {
    togglePetalsBtn.textContent = petalEngine.isPaused() ? '✿ Bật hoa rơi' : '✿ Tạm dừng hoa rơi';
  };
  syncPetalLabel();

  togglePetalsBtn.addEventListener('click', () => {
    petalEngine.setPaused(!petalEngine.isPaused());
    syncPetalLabel();
  });

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'control-pill';
  replayBtn.textContent = '✉ Mở lại thiệp';
  replayBtn.hidden = true;

  controlsBar.append(togglePetalsBtn, replayBtn);

  const invitationView = createInvitationView(weddingConfig, guestName);
  invitationView.element.hidden = true;

  let cleanupReveals: (() => void) | null = null;

  const envelopeStage = createEnvelopeStage({
    config: weddingConfig,
    guestName,
    stateMachine,
    isReducedMotion: () => reducedMotionQuery.matches,
    onOpeningStart: () => {
      invitationView.element.hidden = false;
      if (!reducedMotionQuery.matches && !petalEngine.isPaused()) {
        petalEngine.burst(18);
      }
    },
    onOpenComplete: () => {
      document.body.dataset.stage = 'open';
      replayBtn.hidden = false;
      if (!cleanupReveals) {
        cleanupReveals = initScrollReveals(invitationView.element);
      }
      invitationView.focusHeading();
    },
  });

  replayBtn.addEventListener('click', () => {
    document.body.dataset.stage = 'sealed';
    replayBtn.hidden = true;
    invitationView.element.hidden = true;
    envelopeStage.reset();
  });

  root.append(petalCanvas, controlsBar, envelopeStage.element, invitationView.element);
  petalEngine.start();
}

bootstrap();
