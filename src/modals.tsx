import { Modal } from './components.tsx';
import { IconEye, IconEyeOff } from './icons.tsx';
import { MoleculeRenderer } from './Molecule.tsx';
import type { UnitData } from './types.ts';

export interface ZoomState {
  moleculeId: string;
  showNumbers: boolean;
}

/** 분자 구조 확대 창 */
export function ZoomModal({
  zoom,
  onChange,
  onClose
}: {
  zoom: ZoomState;
  onChange: (next: ZoomState) => void;
  onClose: () => void;
}) {
  return (
    <Modal title="분자 구조 확대" hideTitle wide onClose={onClose}>
      <MoleculeRenderer moleculeId={zoom.moleculeId} showNumbers={zoom.showNumbers} size="lg" />
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => onChange({ ...zoom, showNumbers: !zoom.showNumbers })}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          {zoom.showNumbers ? <IconEyeOff /> : <IconEye />}
          <span>{zoom.showNumbers ? '탄소 번호 숨기기' : '탄소 번호 표시'}</span>
        </button>
      </div>
    </Modal>
  );
}

/** 학습 기록 초기화 확인 창 (전체 / 단원별) */
export function ResetModal({
  mode,
  unit,
  onConfirm,
  onCancel
}: {
  mode: 'all' | 'unit';
  unit: UnitData;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      title={mode === 'all' ? '모든 학습 기록을 삭제할까요?' : `${unit.id}단원 기록을 초기화할까요?`}
      onClose={onCancel}
    >
      <p className="text-sm text-slate-700 leading-relaxed">
        {mode === 'all'
          ? '모든 단원의 진행률, 점수, 오답 기록이 이 브라우저에서 삭제됩니다.'
          : `'${unit.title}' 단원의 진행률, 점수, 오답 기록이 삭제됩니다.`}{' '}
        삭제한 기록은 되돌릴 수 없습니다.
      </p>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          취소
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
        >
          {mode === 'all' ? '모두 삭제' : '초기화'}
        </button>
      </div>
    </Modal>
  );
}
