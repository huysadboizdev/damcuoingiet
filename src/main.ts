import './styles/tokens.css';
import './styles/base.css';
import './styles/moon-gate.css';
import './styles/invitation.css';

import { weddingConfig } from './config/wedding.config';
import { createEnvelopeStateMachine } from './core/envelope-state';
import { parseGuestName } from './core/guest';
import { initScrollReveals } from './motion/scroll-reveal';
import { createInvitationView } from './ui/invitation-view';
import { createMoonGateCover } from './ui/moon-gate-cover';

function bootstrap(): void {
  const root = document.getElementById('app');
  if (!root) {
    return;
  }

  const guestName = parseGuestName(window.location.search, weddingConfig.defaultGuestTitle);
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stateMachine = createEnvelopeStateMachine('sealed');
  document.body.dataset.stage = 'sealed';

  const controlsBar = document.createElement('div');
  controlsBar.className = 'controls-bar';
  controlsBar.setAttribute('role', 'region');
  controlsBar.setAttribute('aria-label', 'Điều khiển thiệp cưới');

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.className = 'control-pill';
  replayBtn.textContent = '✉ Xem lại cổng mở';
  replayBtn.hidden = true;

  controlsBar.append(replayBtn);

  const invitationView = createInvitationView(weddingConfig, guestName);
  invitationView.element.hidden = true;

  let cleanupReveals: (() => void) | null = null;

  const moonGateCover = createMoonGateCover({
    config: weddingConfig,
    guestName,
    stateMachine,
    isReducedMotion: () => reducedMotionQuery.matches,
    onOpeningStart: () => {
      invitationView.element.hidden = false;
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
    moonGateCover.reset();
  });

  window.addEventListener(
    'pagehide',
    () => {
      invitationView.destroy();
      cleanupReveals?.();
    },
    { once: true }
  );

  root.append(controlsBar, moonGateCover.element, invitationView.element);
}

bootstrap();
