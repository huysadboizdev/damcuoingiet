import { DEFAULT_QR_PLACEHOLDER, type GiftAccount } from '../config/wedding.config';
import { closeTopLayerDialog, setupDialogFallbacks } from './lightbox';
import { createPlaceholderBox } from './minimalist-ornaments';

export interface GiftDialogController {
  dialog: HTMLDialogElement;
  openModal: () => void;
}

/**
 * Native modal `<dialog>` displaying groom & bride gift bank accounts and QR slots.
 */
export function createGiftDialog(accounts: GiftAccount[]): GiftDialogController {
  const dialog = document.createElement('dialog');
  dialog.className = 'gift-dialog';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'gift-dialog-title');

  const body = document.createElement('div');
  body.className = 'gift-dialog__body';

  const top = document.createElement('div');
  top.className = 'gift-dialog__top';

  const title = document.createElement('h2');
  title.id = 'gift-dialog-title';
  title.className = 'gift-dialog__title';
  title.textContent = 'Mừng Cưới Đôi Uyên Ương';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'gift-dialog__close';
  closeBtn.setAttribute('aria-label', 'Đóng hộp mừng cưới');
  closeBtn.textContent = '✕';

  top.append(title, closeBtn);

  const desc = document.createElement('p');
  desc.className = 'gift-dialog__desc';
  desc.textContent = 'Quét mã QR hoặc sao chép số tài khoản bên dưới để gửi lời chúc yêu thương.';

  const status = document.createElement('p');
  status.className = 'gift-dialog__status';
  status.setAttribute('aria-live', 'polite');

  const grid = document.createElement('div');
  grid.className = 'gift-dialog__grid';

  for (const account of accounts) {
    const card = document.createElement('article');
    card.className = 'gift-card';

    const role = document.createElement('p');
    role.className = 'gift-card__role';
    role.textContent = account.roleLabel;

    const qrBox = document.createElement('div');
    qrBox.className = 'gift-card__qr';

    if (account.qrSrc) {
      const qrImg = document.createElement('img');
      qrImg.className = 'gift-card__qr-img';
      qrImg.src = account.qrSrc;
      qrImg.alt = account.qrAlt;
      qrImg.loading = 'lazy';
      qrImg.decoding = 'async';
      qrBox.append(qrImg);
    } else {
      qrBox.append(
        createPlaceholderBox(
          account.qrPlaceholderLabel || DEFAULT_QR_PLACEHOLDER,
          'gift-card__qr-placeholder'
        )
      );
    }

    const bank = document.createElement('p');
    bank.className = 'gift-card__bank';
    bank.textContent = account.bankName;

    const numberEl = document.createElement('p');
    numberEl.className = 'gift-card__number';
    numberEl.textContent = account.accountNumber;

    const holder = document.createElement('p');
    holder.className = 'gift-card__holder';
    holder.textContent = account.accountHolder;

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn-outline gift-card__copy';
    copyBtn.textContent = 'Sao chép STK';

    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(account.accountNumber);
          status.textContent = `Đã sao chép số tài khoản ${account.accountNumber} (${account.bankName}).`;
        } else {
          status.textContent = `Vui lòng chọn thủ công số tài khoản: ${account.accountNumber}`;
        }
      } catch {
        status.textContent = `Vui lòng chọn thủ công số tài khoản: ${account.accountNumber}`;
      }
    });

    card.append(role, qrBox, bank, numberEl, holder, copyBtn);
    grid.append(card);
  }

  closeBtn.addEventListener('click', () => {
    void closeTopLayerDialog(dialog);
  });

  setupDialogFallbacks(dialog);
  body.append(top, desc, grid, status);
  dialog.append(body);

  return {
    dialog,
    openModal: () => {
      status.textContent = '';
      if (!dialog.open) {
        dialog.showModal();
      }
    },
  };
}
