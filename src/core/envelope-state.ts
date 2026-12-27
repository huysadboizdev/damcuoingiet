export type EnvelopePhase = 'sealed' | 'opening' | 'open';

export interface OpenOptions {
  reducedMotion: boolean;
}

export interface EnvelopeStateMachine {
  getPhase: () => EnvelopePhase;
  open: (options: OpenOptions) => boolean;
  completeOpen: () => void;
  replay: () => void;
}

/**
 * Pure state machine governing the four-beat wedding envelope opening sequence.
 */
export function createEnvelopeStateMachine(
  initialPhase: EnvelopePhase = 'sealed'
): EnvelopeStateMachine {
  let phase: EnvelopePhase = initialPhase;

  return {
    getPhase: () => phase,
    open: ({ reducedMotion }) => {
      if (phase !== 'sealed') {
        return false;
      }
      phase = reducedMotion ? 'open' : 'opening';
      return true;
    },
    completeOpen: () => {
      if (phase === 'opening') {
        phase = 'open';
      }
    },
    replay: () => {
      phase = 'sealed';
    },
  };
}
