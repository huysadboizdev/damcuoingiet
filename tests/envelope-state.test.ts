import { describe, expect, it } from 'vitest';
import { createEnvelopeStateMachine } from '../src/core/envelope-state';

describe('createEnvelopeStateMachine', () => {
  it('starts in sealed phase and transitions through opening to open', () => {
    const machine = createEnvelopeStateMachine();
    expect(machine.getPhase()).toBe('sealed');

    const didStart = machine.open({ reducedMotion: false });
    expect(didStart).toBe(true);
    expect(machine.getPhase()).toBe('opening');

    // Duplicate open requests while opening must be ignored
    expect(machine.open({ reducedMotion: false })).toBe(false);
    expect(machine.getPhase()).toBe('opening');

    machine.completeOpen();
    expect(machine.getPhase()).toBe('open');
  });

  it('jumps directly from sealed to open when reducedMotion is true', () => {
    const machine = createEnvelopeStateMachine();
    const didStart = machine.open({ reducedMotion: true });

    expect(didStart).toBe(true);
    expect(machine.getPhase()).toBe('open');
  });

  it('allows replaying the envelope sequence from open back to sealed', () => {
    const machine = createEnvelopeStateMachine();
    machine.open({ reducedMotion: false });
    machine.completeOpen();
    expect(machine.getPhase()).toBe('open');

    machine.replay();
    expect(machine.getPhase()).toBe('sealed');
  });
});
