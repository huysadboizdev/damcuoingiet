import type { WeddingConfig } from '../config/wedding.config';
import type { EnvelopePhase, EnvelopeStateMachine } from '../core/envelope-state';

export interface EnvelopeStageOptions {
  config: WeddingConfig;
  guestName: string;
  stateMachine: EnvelopeStateMachine;
  isReducedMotion: () => boolean;
  onOpeningStart: () => void;
  onOpenComplete: () => void;
}

export interface EnvelopeStageController {
  element: HTMLElement;
  reset: () => void;
  setGuestName: (name: string) => void;
}

const OPENING_DURATION_MS = 1350;

/**
 * Renders the 3D paper-grain envelope opening sequence with wax seal and twin white doves.
 */
export function createEnvelopeStage(options: EnvelopeStageOptions): EnvelopeStageController {
  const { config, stateMachine, isReducedMotion, onOpeningStart, onOpenComplete } = options;

  const section = document.createElement('section');
  section.className = 'envelope-stage';
  section.setAttribute('aria-label', 'Phong bì thiệp cưới');
  section.dataset.phase = stateMachine.getPhase();

  const archImg = document.createElement('img');
  archImg.className = 'envelope-stage__arch-top';
  archImg.src = config.assets.peonyArch.src;
  archImg.alt = '';
  archImg.setAttribute('aria-hidden', 'true');
  archImg.width = config.assets.peonyArch.width;
  archImg.height = config.assets.peonyArch.height;
  archImg.decoding = 'async';

  const cornerLeft = document.createElement('img');
  cornerLeft.className = 'envelope-stage__corner envelope-stage__corner--left';
  cornerLeft.src = config.assets.floralCorner.src;
  cornerLeft.alt = '';
  cornerLeft.setAttribute('aria-hidden', 'true');
  cornerLeft.width = config.assets.floralCorner.width;
  cornerLeft.height = config.assets.floralCorner.height;
  cornerLeft.decoding = 'async';

  const cornerRight = document.createElement('img');
  cornerRight.className = 'envelope-stage__corner envelope-stage__corner--right';
  cornerRight.src = config.assets.floralCorner.src;
  cornerRight.alt = '';
  cornerRight.setAttribute('aria-hidden', 'true');
  cornerRight.width = config.assets.floralCorner.width;
  cornerRight.height = config.assets.floralCorner.height;
  cornerRight.decoding = 'async';

  const inner = document.createElement('div');
  inner.className = 'envelope-stage__inner';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'envelope-stage__eyebrow';
  eyebrow.textContent = 'Thiệp Báo Hỷ · Wedding Invitation';

  const scene = document.createElement('div');
  scene.className = 'envelope-scene';

  const envelope = document.createElement('div');
  envelope.className = 'envelope';

  const innerCard = document.createElement('div');
  innerCard.className = 'envelope__card';

  const monogram = document.createElement('span');
  monogram.className = 'envelope__card-monogram';
  monogram.textContent = `${config.groom.firstName} & ${config.bride.firstName}`;

  const cardSub = document.createElement('span');
  cardSub.className = 'envelope__card-sub';
  cardSub.textContent = config.ceremony.solarDate;
  innerCard.append(monogram, cardSub);

  const pocket = document.createElement('div');
  pocket.className = 'envelope__pocket';

  const inviteLabel = document.createElement('p');
  inviteLabel.className = 'envelope__invite-label';
  inviteLabel.textContent = config.invitationHeadline;

  const guestHeading = document.createElement('p');
  guestHeading.className = 'envelope__guest-name';
  guestHeading.textContent = options.guestName;
  pocket.append(inviteLabel, guestHeading);

  const flap = document.createElement('div');
  flap.className = 'envelope__flap';

  const sealBtn = document.createElement('button');
  sealBtn.type = 'button';
  sealBtn.className = 'envelope__seal';
  sealBtn.setAttribute(
    'aria-label',
    `Mở thiệp cưới của ${config.groom.firstName} và ${config.bride.firstName}`
  );

  const sealImg = document.createElement('img');
  sealImg.className = 'envelope__seal-img';
  sealImg.src = config.assets.waxSeal.src;
  sealImg.alt = config.assets.waxSeal.alt;
  sealImg.width = config.assets.waxSeal.width;
  sealImg.height = config.assets.waxSeal.height;
  sealImg.setAttribute('fetchpriority', 'high');
  sealBtn.append(sealImg);

  const dovesLayer = document.createElement('div');
  dovesLayer.className = 'envelope__doves';
  dovesLayer.setAttribute('aria-hidden', 'true');

  const doveLeft = document.createElement('img');
  doveLeft.className = 'envelope__dove envelope__dove--left';
  doveLeft.src = config.assets.doveLeft.src;
  doveLeft.alt = '';
  doveLeft.width = config.assets.doveLeft.width;
  doveLeft.height = config.assets.doveLeft.height;

  const doveRight = document.createElement('img');
  doveRight.className = 'envelope__dove envelope__dove--right';
  doveRight.src = config.assets.doveRight.src;
  doveRight.alt = '';
  doveRight.width = config.assets.doveRight.width;
  doveRight.height = config.assets.doveRight.height;

  dovesLayer.append(doveLeft, doveRight);
  envelope.append(innerCard, pocket, flap, sealBtn, dovesLayer);
  scene.append(envelope);

  const hint = document.createElement('p');
  hint.className = 'envelope-stage__hint';
  hint.textContent = 'Chạm vào dấu sáp vàng kim để mở thiệp';

  const openCta = document.createElement('button');
  openCta.type = 'button';
  openCta.className = 'envelope-stage__open-cta';
  openCta.textContent = 'Mở Thiệp Mời';

  inner.append(archImg, eyebrow, scene, hint, openCta);
  section.append(cornerLeft, cornerRight, inner);

  let completionTimer: number | null = null;

  const syncPhaseAttr = (phase: EnvelopePhase): void => {
    section.dataset.phase = phase;
    if (phase === 'open') {
      section.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        if (stateMachine.getPhase() === 'open') {
          section.hidden = true;
        }
      }, 650);
    } else {
      section.hidden = false;
      section.removeAttribute('aria-hidden');
    }
  };

  const triggerOpen = (): void => {
    const reducedMotion = isReducedMotion();
    const started = stateMachine.open({ reducedMotion });
    if (!started) {
      return;
    }

    syncPhaseAttr(stateMachine.getPhase());
    onOpeningStart();

    if (reducedMotion) {
      syncPhaseAttr('open');
      onOpenComplete();
      return;
    }

    if (completionTimer !== null) {
      window.clearTimeout(completionTimer);
    }
    completionTimer = window.setTimeout(() => {
      completionTimer = null;
      stateMachine.completeOpen();
      syncPhaseAttr(stateMachine.getPhase());
      onOpenComplete();
    }, OPENING_DURATION_MS);
  };

  sealBtn.addEventListener('click', triggerOpen);
  openCta.addEventListener('click', triggerOpen);

  return {
    element: section,
    reset: () => {
      if (completionTimer !== null) {
        window.clearTimeout(completionTimer);
        completionTimer = null;
      }
      stateMachine.replay();
      section.hidden = false;
      section.removeAttribute('aria-hidden');
      // Force frame flush so CSS transition replays cleanly from sealed state
      void section.offsetWidth;
      syncPhaseAttr('sealed');
      sealBtn.focus();
    },
    setGuestName: (name: string) => {
      guestHeading.textContent = name;
    },
  };
}
