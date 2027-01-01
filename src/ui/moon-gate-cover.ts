import { DEFAULT_PHOTO_PLACEHOLDER, type WeddingConfig } from '../config/wedding.config';
import type { EnvelopePhase, EnvelopeStateMachine } from '../core/envelope-state';
import {
  createCircularArcRingSvg,
  createFramedHeading,
  createPlaceholderBox,
} from './minimalist-ornaments';

export interface MoonGateCoverOptions {
  config: WeddingConfig;
  guestName: string;
  stateMachine: EnvelopeStateMachine;
  isReducedMotion: () => boolean;
  onOpeningStart: () => void;
  onOpenComplete: () => void;
}

export interface MoonGateCoverController {
  element: HTMLElement;
  reset: () => void;
  setGuestName: (name: string) => void;
}

const OPENING_DURATION_MS = 650;

/**
 * Minimalist circular Moon-Gate cover screen inspired by thiepmoionl (`TIN VUI`),
 * cleanly devoid of birds, flowers, or falling petals.
 */
export function createMoonGateCover(options: MoonGateCoverOptions): MoonGateCoverController {
  const { config, stateMachine, isReducedMotion, onOpeningStart, onOpenComplete } = options;

  const section = document.createElement('section');
  section.className = 'moon-gate-cover';
  section.setAttribute('aria-label', 'Cổng mở thiệp cưới');
  section.dataset.phase = stateMachine.getPhase();

  const sheet = document.createElement('div');
  sheet.className = 'moon-gate-cover__sheet';

  const topTag = document.createElement('p');
  topTag.className = 'moon-gate-cover__dateline';
  topTag.textContent = `THIỆP MỜI CƯỚI · ${config.ceremony.solarCompactDate}`;

  const titleBanner = createFramedHeading('TIN VUI', '', {
    tagName: 'p',
    withReveal: false,
  });

  const gateBtn = document.createElement('button');
  gateBtn.type = 'button';
  gateBtn.className = 'moon-gate__trigger';
  gateBtn.setAttribute(
    'aria-label',
    `Mở thiệp cưới của ${config.groom.firstName} và ${config.bride.firstName}`
  );

  const ringSvg = createCircularArcRingSvg({
    size: 360,
    ringRadius: 132,
    dottedRadius: 122,
    topText: `${config.groom.firstName} & ${config.bride.firstName}`.toLocaleUpperCase('vi-VN'),
    topRadius: 148,
    bottomText: `${config.ceremony.dayOfWeek} · ${config.ceremony.solarDate}`.toLocaleUpperCase('vi-VN'),
    bottomRadius: 158,
    showCardinalDots: true,
  });

  const aperture = document.createElement('span');
  aperture.className = 'moon-gate__aperture';

  const coverPhoto = config.assets.coverPortrait;
  if (coverPhoto.src) {
    const img = document.createElement('img');
    img.className = 'moon-gate__img';
    img.src = coverPhoto.src;
    img.alt = coverPhoto.alt;
    img.width = coverPhoto.width;
    img.height = coverPhoto.height;
    img.setAttribute('fetchpriority', 'high');
    aperture.append(img);
  } else {
    aperture.append(
      createPlaceholderBox(
        coverPhoto.placeholderLabel || DEFAULT_PHOTO_PLACEHOLDER,
        'moon-gate__placeholder'
      )
    );
  }

  gateBtn.append(ringSvg, aperture);

  const guestWrap = document.createElement('p');
  guestWrap.className = 'moon-gate-cover__guest';
  const invitePrefix = document.createTextNode(`${config.invitationHeadline}: `);
  const guestStrong = document.createElement('strong');
  guestStrong.className = 'moon-gate-cover__guest-name';
  guestStrong.textContent = options.guestName;
  guestWrap.append(invitePrefix, guestStrong);

  const hint = document.createElement('p');
  hint.className = 'moon-gate-cover__hint';
  hint.textContent = 'Chạm vào vòng Nguyệt Môn để mở thiệp';

  const openCta = document.createElement('button');
  openCta.type = 'button';
  openCta.className = 'btn-sage moon-gate__open-cta';
  openCta.textContent = 'Mở Thiệp Mời';

  sheet.append(topTag, titleBanner, gateBtn, guestWrap, hint, openCta);
  section.append(sheet);

  let completionTimer: number | null = null;

  const syncPhaseAttr = (phase: EnvelopePhase): void => {
    section.dataset.phase = phase;
    if (phase === 'open') {
      section.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        if (stateMachine.getPhase() === 'open') {
          section.hidden = true;
        }
      }, 450);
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

  gateBtn.addEventListener('click', triggerOpen);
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
      void section.offsetWidth;
      syncPhaseAttr('sealed');
      gateBtn.focus();
    },
    setGuestName: (name: string) => {
      guestStrong.textContent = name;
    },
  };
}
