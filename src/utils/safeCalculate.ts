import { CalculatorItem } from '../types';

export interface SafeCalculationOutput {
  result: string | number;
  secondaryResult?: string | number;
  note?: string;
  steps?: string[];
  formula?: string;
  isInvalid: boolean;
}

const INVALID_OUTPUT_REGEX = /NaN|-?Infinity|\bundefined\b|\bnull\b|^Invalid Date$/i;
const HAS_INVALID_TOKEN_REGEX = /NaN|-?Infinity|\bundefined\b|\bnull\b|^Invalid Date$/;

export function safeCalculate(
  calculator: CalculatorItem,
  rawInputs: Record<string, any>
): SafeCalculationOutput {
  const sanitized: Record<string, any> = {};

  for (const inp of calculator.inputs) {
    const val = rawInputs[inp.id];
    if (inp.type === 'number' || inp.type === 'range') {
      if (val === '' || val === undefined || val === null) {
        sanitized[inp.id] = 0;
      } else {
        const num = Number(val);
        if (!Number.isFinite(num) && !Number.isNaN(num)) {
          return {
            result: 'Number too large',
            secondaryResult: 'Please enter a smaller number within supported limits.',
            isInvalid: true,
          };
        }
        sanitized[inp.id] = Number.isFinite(num) ? num : 0;
      }
    } else if (inp.type === 'select') {
      sanitized[inp.id] = val !== undefined && val !== '' ? val : inp.defaultValue;
    } else {
      sanitized[inp.id] = val !== undefined && val !== null ? String(val) : '';
    }
  }

  try {
    const output = calculator.calculate(sanitized);
    const resultStr =
      output.result === undefined || output.result === null ? '' : String(output.result);

    if (
      !resultStr.trim() ||
      HAS_INVALID_TOKEN_REGEX.test(resultStr) ||
      /^Invalid Date$/i.test(resultStr.trim())
    ) {
      const cleanNote =
        output.note && !INVALID_OUTPUT_REGEX.test(output.note) ? output.note : undefined;
      const cleanFormula =
        output.formula && !INVALID_OUTPUT_REGEX.test(output.formula) ? output.formula : undefined;
      return {
        result: 'Enter valid values',
        secondaryResult: 'Please enter valid inputs within supported limits.',
        note: cleanNote,
        formula: cleanFormula,
        isInvalid: true,
      };
    }

    const secondaryStr =
      output.secondaryResult !== undefined && output.secondaryResult !== null
        ? String(output.secondaryResult)
        : undefined;

    const cleanSecondary =
      secondaryStr && !HAS_INVALID_TOKEN_REGEX.test(secondaryStr)
        ? output.secondaryResult
        : undefined;

    const cleanNote =
      output.note && !HAS_INVALID_TOKEN_REGEX.test(output.note) ? output.note : undefined;

    const cleanFormula =
      output.formula && !HAS_INVALID_TOKEN_REGEX.test(output.formula) ? output.formula : undefined;

    const cleanSteps = output.steps?.filter((s) => !HAS_INVALID_TOKEN_REGEX.test(s));

    return {
      ...output,
      secondaryResult: cleanSecondary,
      note: cleanNote,
      formula: cleanFormula,
      steps: cleanSteps,
      isInvalid: false,
    };
  } catch {
    return {
      result: 'Enter valid values',
      secondaryResult: 'Please check your inputs and try again.',
      isInvalid: true,
    };
  }
}
