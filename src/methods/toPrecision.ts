import { MAX_DP, INVALID, UNDEFINED } from '../constants';
import { round } from '../round';
import { stringify } from '../stringify';
import type { BigInstance } from '../types';

/**
 * 返回表示当前 Big 值的字符串，舍入到 sd 位有效数字
 * 使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 * 如果 sd 小于表示普通表示法中值的整数部分所需的数字数，使用指数表示法
 * @param x - Big 数字实例
 * @param sd - 有效数字：整数，1 到 MAX_DP（含），如果未指定则不进行舍入
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 字符串表示，可能使用指数表示法
 */
export function toPrecision(x: BigInstance, sd?: number, rm?: number): string {
  const Big = x.constructor as any;
  const n = x.c[0];

  if (sd !== UNDEFINED) {
    if (sd !== ~~sd || sd < 1 || sd > MAX_DP) {
      throw Error(INVALID + 'precision');
    }
    x = round(new Big(x), sd, rm);
    for (; x.c.length < sd;) x.c.push(0);
  }

  return stringify(x, sd !== undefined && (sd <= x.e || x.e <= Big.NE || x.e >= Big.PE), !!n);
}
