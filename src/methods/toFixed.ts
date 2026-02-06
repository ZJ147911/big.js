import { MAX_DP, INVALID_DP, UNDEFINED } from '../constants';
import { round } from '../round';
import { stringify } from '../stringify';
import type { BigInstance } from '../types';

/**
 * 返回表示当前 Big 值的字符串，使用普通表示法
 * 舍入到 dp 位固定小数，使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 *
 * 注意：(-0).toFixed(0) 是 '0'，但 (-0.1).toFixed(0) 是 '-0'
 * (-0).toFixed(1) 是 '0.0'，但 (-0.01).toFixed(1) 是 '-0.0'
 * @param x - Big 数字实例
 * @param dp - 小数位数：整数，0 到 MAX_DP（含），如果未指定则不进行舍入
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 普通表示法的字符串
 */
export function toFixed(x: BigInstance, dp?: number, rm?: number): string {
  const n = x.c[0];

  if (dp !== UNDEFINED) {
    if (dp !== ~~dp || dp < 0 || dp > MAX_DP) {
      throw Error(INVALID_DP);
    }
    const BigConstructor = x.constructor as any;
    x = round(new BigConstructor(x), dp + x.e + 1, rm);

    // 如果向上舍入，x.e 可能已更改
    for (dp = dp + x.e + 1; x.c.length < dp;) x.c.push(0);
  }

  return stringify(x, false, !!n);
}
