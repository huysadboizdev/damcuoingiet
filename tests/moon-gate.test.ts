// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { weddingConfig } from '../src/config/wedding.config';
import { createEnvelopeStateMachine } from '../src/core/envelope-state';
import { createMoonGateCover } from '../src/ui/moon-gate-cover';

describe('createMoonGateCover', () => {
  it('renders minimalist Moon-Gate cover with curved SVG typography and zero birds or flowers', () => {
    const stateMachine = createEnvelopeStateMachine('sealed');
    const cover = createMoonGateCover({
      config: weddingConfig,
      guestName: 'Gia đình Anh Nam',
      stateMachine,
      isReducedMotion: () => false,
      onOpeningStart: vi.fn(),
      onOpenComplete: vi.fn(),
    });

    const text = cover.element.textContent ?? '';
    expect(text).toContain('THIỆP MỜI CƯỚI');
    expect(text).toContain('TIN VUI');
    expect(text).toContain('MINH QUÂN & THẢO VY');
    expect(text).toContain('CHỦ NHẬT · 17 · 01 · 2027');
    expect(text).toContain('Gia đình Anh Nam');
    expect(text).toContain('Bỏ ảnh cưới của bạn vào');

    // Verify no bird, floral, wax seal, or flower icon glyphs exist
    expect(text).not.toContain('✿');
    expect(cover.element.querySelector('.envelope__seal')).toBeNull();
    expect(cover.element.querySelector('.envelope__dove')).toBeNull();
    expect(cover.element.querySelectorAll('img').length).toBe(0);

    // Unique SVG arc IDs inside defs/textPaths
    const arcIds = Array.from(cover.element.querySelectorAll('svg [id]')).map((el) => el.id);
    expect(arcIds.length).toBeGreaterThanOrEqual(2);
    expect(new Set(arcIds).size).toBe(arcIds.length);
  });

  it('transitions from sealed to open on trigger click and supports replay reset', () => {
    vi.useFakeTimers();
    const stateMachine = createEnvelopeStateMachine('sealed');
    const onOpeningStart = vi.fn();
    const onOpenComplete = vi.fn();

    const cover = createMoonGateCover({
      config: weddingConfig,
      guestName: 'Quý Khách',
      stateMachine,
      isReducedMotion: () => false,
      onOpeningStart,
      onOpenComplete,
    });

    const trigger = cover.element.querySelector<HTMLButtonElement>('.moon-gate__trigger');
    expect(trigger).not.toBeNull();
    trigger?.click();

    expect(onOpeningStart).toHaveBeenCalledTimes(1);
    expect(stateMachine.getPhase()).toBe('opening');
    expect(onOpenComplete).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(stateMachine.getPhase()).toBe('open');
    expect(onOpenComplete).toHaveBeenCalledTimes(1);

    cover.reset();
    expect(stateMachine.getPhase()).toBe('sealed');
    expect(cover.element.dataset.phase).toBe('sealed');
    vi.useRealTimers();
  });

  it('completes opening immediately when reducedMotion is true', () => {
    const stateMachine = createEnvelopeStateMachine('sealed');
    const onOpenComplete = vi.fn();

    const cover = createMoonGateCover({
      config: weddingConfig,
      guestName: 'Quý Khách',
      stateMachine,
      isReducedMotion: () => true,
      onOpeningStart: vi.fn(),
      onOpenComplete,
    });

    cover.element.querySelector<HTMLButtonElement>('.moon-gate__open-cta')?.click();
    expect(stateMachine.getPhase()).toBe('open');
    expect(onOpenComplete).toHaveBeenCalledTimes(1);
  });
});
