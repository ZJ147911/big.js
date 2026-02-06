import { MAX_POWER, INVALID } from '../constants';
import type { BigInstance } from '../types';

/**
 * 返回一个 Big，其值为当前 Big 的 n 次幂
 * 如果 n 为负数，使用舍入模式 Big.RM 舍入到最多 Big.DP 位小数
 * @param x - Big 数字实例（底数）
 * @param exponent - 指数，整数，-MAX_POWER 到 MAX_POWER（含）
 * @returns 新的 Big 实例，值为 x 的 exponent 次幂
 */
export function pow(x: BigInstance, exponent: number): BigInstance {
  const BigConstructor = x.constructor as any;
  const one = new BigConstructor('1') as BigInstance;
  let result = one;
  const isNegative = exponent < 0;

  if (exponent !== ~~exponent || exponent < -MAX_POWER || exponent > MAX_POWER) {
    throw Error(INVALID + 'exponent');
  }

  let power = isNegative ? -exponent : exponent;
  let base = x;

  const times = (x.constructor as any).prototype.times;
  const div = (x.constructor as any).prototype.div;
  for (;;) {
    if (power & 1) result = times.call(result, base) as BigInstance;
    power >>= 1;
    if (!power) break;
    base = times.call(base, base) as BigInstance;
  }

  return isNegative ? div.call(one, result) as BigInstance : result;
}
