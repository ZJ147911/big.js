import { DIV_BY_ZERO } from '../constants';
import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 对 Big y 取模的值
 * @param x - 被除数 Big 数字实例
 * @param y - 除数 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x % y
 */
export function mod(x: BigInstance, y: BigInstance | number | string | bigint): BigInstance {
  let yGreaterThanX: boolean;
  const Big = x.constructor as any;
  const xSign = x.s;
  const yInstance = new Big(y as any) as BigInstance;
  const ySign = yInstance.s;

  if (!yInstance.c[0]) {
    throw Error(DIV_BY_ZERO);
  }

  const cmp = (x.constructor as any).prototype.cmp;
  x.s = yInstance.s = 1;
  yGreaterThanX = cmp.call(yInstance, x) == 1;
  x.s = xSign;
  yInstance.s = ySign;

  if (yGreaterThanX) return new Big(x) as BigInstance;

  const savedDP = Big.DP;
  const savedRM = Big.RM;
  Big.DP = Big.RM = 0;
  const div = (x.constructor as any).prototype.div;
  const times = (x.constructor as any).prototype.times;
  const minus = (x.constructor as any).prototype.minus;
  const divResult = div.call(x, yInstance);
  const timesResult = times.call(divResult, yInstance);
  const result = minus.call(x, timesResult);
  Big.DP = savedDP;
  Big.RM = savedRM;

  return result;
}
