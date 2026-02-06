import { MAX_DP, INVALID } from '../constants';
import { round } from '../round';
import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 舍入到最多 sd 位有效数字
 * 使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 * @param x - Big 数字实例
 * @param sd - 有效数字：整数，1 到 MAX_DP（含）
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 新的 Big 实例，值为舍入后的结果
 */
export function prec(x: BigInstance, sd: number, rm?: number): BigInstance {
  if (sd !== ~~sd || sd < 1 || sd > MAX_DP) {
    throw Error(INVALID + 'precision');
  }
  return round(new (x.constructor as any)(x) as BigInstance, sd, rm);
}
