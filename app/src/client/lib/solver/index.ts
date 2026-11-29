import type { Calc } from './types';
import { elCircuit, elPower, elCost } from './electric';
import { quangLens, quangFindF, coMeet, coAvg, coWork } from './optics-motion';
import { coIncline, coArch, coPress, nhietQ, nhietMix, nhietFuel, nhietJoule, tuTrans, tuLoss, tuForce } from './mech-heat-em';
import { elLamp, elRho, elMax, elCauday } from './el-extra';
import { tnArch, tnBessel, quangAo, nhietHieusuat, coShare, coDongnuoc } from './experiments';

// Toàn bộ 28 bộ tính (18 từ solver.js + 10 từ solver2.js), đúng thứ tự cũ.
export const CALCS: Calc[] = [
  elCircuit, elPower, elCost, quangLens, quangFindF, coMeet, coAvg, coWork, coIncline, coArch, coPress,
  nhietQ, nhietMix, nhietFuel, nhietJoule, tuTrans, tuLoss, tuForce,
  elLamp, elRho, elMax, elCauday, tnArch, tnBessel, quangAo, nhietHieusuat, coShare, coDongnuoc,
];

export const calcById = (id: string): Calc | undefined => CALCS.find(c => c.id === id);

/** Năm nhóm dạng bài, đúng nhãn và ghi chú của bản cũ. */
export const CALC_CATS: { id: string; name: string; note: string }[] = [
  { id: 'el', name: 'Điện học', note: 'Mạch điện, công suất, tiền điện' },
  { id: 'quang', name: 'Quang hình', note: 'Thấu kính, dựng ảnh' },
  { id: 'co', name: 'Cơ học', note: 'Chuyển động, lực, công' },
  { id: 'nhiet', name: 'Nhiệt học', note: 'Nhiệt lượng, cân bằng nhiệt' },
  { id: 'tu', name: 'Điện từ', note: 'Máy biến áp, hao phí, lực từ' },
];
