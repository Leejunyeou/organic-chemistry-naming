import type { UnitData } from '../types.ts';
import { DEEP_CONCEPTS, DEEP_MOLECULES } from './deepConcepts.ts';
import { EXTRA_MOLECULES, EXTRA_QUESTIONS } from './extraQuestions.ts';
import { GROUP_MOLECULES } from './functionalGroups.ts';
import { MOLECULE_SPECS, type MoleculeSpec } from './molecules.ts';
import { BASE_UNITS } from './units.ts';

/** 단원 설명(units.ts)에 보충 개념과 추가 문제를 합친 전체 학습 과정. */
export const CHEMISTRY_UNITS: UnitData[] = BASE_UNITS.map((unit) => ({
  ...unit,
  prefixSuffixTable: [...unit.prefixSuffixTable, ...DEEP_CONCEPTS[unit.id].affixes],
  structuredRules: [...unit.structuredRules, ...DEEP_CONCEPTS[unit.id].rules],
  questions: [...unit.questions, ...EXTRA_QUESTIONS[unit.id]]
}));

export const MOLECULES: Record<string, MoleculeSpec> = { ...MOLECULE_SPECS, ...EXTRA_MOLECULES, ...DEEP_MOLECULES, ...GROUP_MOLECULES };
