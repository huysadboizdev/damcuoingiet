import { computeCountdown } from '../core/countdown';
import { createFramedHeading } from './minimalist-ornaments';

export interface CountdownBandOptions {
  targetIsoDate: string;
  coupleNames: string;
  closingBlessing: string;
  guestModalBtn: HTMLButtonElement;
}

export interface CountdownBandController {
  element: HTMLElement;
  destroy: () => void;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Renders the full-bleed deep forest-sage countdown & Thank You footer band.
 */
export function createCountdownBand(options: CountdownBandOptions): CountdownBandController {
  const { targetIsoDate, coupleNames, closingBlessing, guestModalBtn } = options;

  const footer = document.createElement('footer');
  footer.className = 'countdown-band';
  footer.setAttribute('aria-labelledby', 'countdown-heading-title');

  const heading = createFramedHeading('Đếm Ngược Ngày Chung Đôi', 'cho đến ngày hạnh phúc', {
    headingId: 'countdown-heading-title',
    variant: 'dark',
    withReveal: true,
  });

  const dayHero = document.createElement('p');
  dayHero.className = 'countdown-band__day-hero';
  dayHero.setAttribute('aria-live', 'off');

  const clockGrid = document.createElement('div');
  clockGrid.className = 'countdown-band__clock';

  const makeUnit = (label: string): { root: HTMLDivElement; valueEl: HTMLSpanElement } => {
    const unit = document.createElement('div');
    unit.className = 'countdown-band__unit';

    const valueEl = document.createElement('span');
    valueEl.className = 'countdown-band__value';

    const labelEl = document.createElement('span');
    labelEl.className = 'countdown-band__label';
    labelEl.textContent = label;

    unit.append(valueEl, labelEl);
    return { root: unit, valueEl };
  };

  const hoursUnit = makeUnit('Giờ');
  const minutesUnit = makeUnit('Phút');
  const secondsUnit = makeUnit('Giây');
  clockGrid.append(hoursUnit.root, minutesUnit.root, secondsUnit.root);

  const renderSnapshot = (): void => {
    const snap = computeCountdown(targetIsoDate);
    if (snap.status === 'passed') {
      dayHero.textContent = 'Đã Chung Đôi Trọn Vẹn';
      dayHero.classList.add('countdown-band__day-hero--note');
    } else if (snap.status === 'today') {
      dayHero.textContent = 'Hôm Nay · D-0';
      dayHero.classList.remove('countdown-band__day-hero--note');
    } else {
      dayHero.textContent = `D-${snap.days}`;
      dayHero.classList.remove('countdown-band__day-hero--note');
    }

    hoursUnit.valueEl.textContent = padTwo(snap.hours);
    minutesUnit.valueEl.textContent = padTwo(snap.minutes);
    secondsUnit.valueEl.textContent = padTwo(snap.seconds);
  };

  renderSnapshot();
  const intervalId = window.setInterval(renderSnapshot, 1000);

  const thankDivider = document.createElement('div');
  thankDivider.className = 'countdown-band__thank-rule';
  thankDivider.textContent = '— THANK YOU —';

  const thankTitle = document.createElement('p');
  thankTitle.className = 'countdown-band__thank-script';
  thankTitle.textContent = 'Trân trọng cảm ơn';

  const signOff = document.createElement('p');
  signOff.className = 'countdown-band__signoff';
  signOff.textContent = `— ${coupleNames.toLocaleUpperCase('vi-VN')} —`;

  const blessingEl = document.createElement('p');
  blessingEl.className = 'countdown-band__blessing';
  blessingEl.textContent = closingBlessing;

  const toolWrap = document.createElement('div');
  toolWrap.className = 'countdown-band__actions';
  guestModalBtn.className = 'btn-outline-light';
  toolWrap.append(guestModalBtn);

  footer.append(
    heading,
    dayHero,
    clockGrid,
    thankDivider,
    thankTitle,
    signOff,
    blessingEl,
    toolWrap
  );

  return {
    element: footer,
    destroy: () => {
      window.clearInterval(intervalId);
    },
  };
}
