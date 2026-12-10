import { leastThinking } from './gemini';

describe('leastThinking', () => {
  it('turns thinking off where the model allows it', () => {
    expect(leastThinking('gemini-flash-lite-latest')).toEqual({
      thinkingConfig: { thinkingLevel: 'minimal' },
    });
    // Gemini 3 Flash refuses "minimal"
    expect(leastThinking('gemini-3.8-flash')).toEqual({
      thinkingConfig: { thinkingLevel: 'low' },
    });
    expect(leastThinking('gemini-2.5-flash-lite')).toEqual({
      thinkingConfig: { thinkingBudget: 0 },
    });
  });
});
