import { MAX_DP, INVALID_DP, UNDEFINED } from '../constants';
import { round } from '../round';
import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 舍入到最多 dp 位小数
 * 使用舍入模式 rm，如果未指定 rm 则使用 Big.RM
 * 如果 dp 为负数，舍入到 10**-dp 的倍数的整数
 * 如果未指定 dp，舍入到 0 位小数
 * @param x - Big 数字实例
 * @param dp - 小数位数：整数，-MAX_DP 到 MAX_DP（含），如果未指定则默认为 0
 * @param rm - 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)，如果未指定则使用 Big.RM
 * @returns 新的 Big 实例，值为舍入后的结果
 */
export function roundMethod(x: BigInstance, dp?: number, rm?: number): BigInstance {
  if (dp === UNDEFINED) dp = 0;
  else if (dp !== ~~dp || dp < -MAX_DP || dp > MAX_DP) {
    throw Error(INVALID_DP);
  }
  return round(new (x.constructor as any)(x) as BigInstance, dp + x.e + 1, rm);
}
