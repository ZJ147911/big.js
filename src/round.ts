
import { UNDEFINED, INVALID_RM } from './constants';
import type { BigInstance } from './types';
/*
 * 使用舍入模式 rm 将 Big x 舍入到最多 sd 位有效数字
 *
 * x {Big} 要舍入的 Big
 * sd {number} 有效数字：整数，0 到 MAX_DP（含）
 * rm {number} 舍入模式：0 (向下), 1 (四舍五入), 2 (四舍六入五成双) 或 3 (向上)
 * [more] {boolean} 除法的结果是否被截断
 */
export function round(x: BigInstance, sd: number, rm?: number, more?: boolean): BigInstance {
  const xc = x.c;

  if (rm === UNDEFINED) rm = (x.constructor as any).RM;
  if (rm !== 0 && rm !== 1 && rm !== 2 && rm !== 3) {
    throw Error(INVALID_RM);
  }

  if (sd < 1) {
    const shouldRoundUp =
      rm === 3 && (more || !!xc[0]) || sd === 0 && (
      rm === 1 && xc[0] >= 5 ||
      rm === 2 && (xc[0] > 5 || xc[0] === 5 && (more || xc[1] !== UNDEFINED))
    );
    more = !!shouldRoundUp;

    xc.length = 1;

    if (more) {

      // 1, 0.1, 0.01, 0.001, 0.0001 等
      x.e = x.e - sd + 1;
      xc[0] = 1;
    } else {

      // 零
      xc[0] = x.e = 0;
    }
  } else if (sd < xc.length) {

    // xc[sd] 是可能被向上舍入的数字之后的数字
    const shouldRoundUp =
      rm === 1 && xc[sd] >= 5 ||
      rm === 2 && (xc[sd] > 5 || xc[sd] === 5 &&
        (more || xc[sd + 1] !== UNDEFINED || (xc[sd - 1] & 1) !== 0)) ||
      rm === 3 && (more || !!xc[0]);
    more = !!shouldRoundUp;

    // 移除所需精度之后的任何数字
    xc.length = sd;

    // 向上舍入？
    if (more) {

      // 向上舍入可能意味着前一个数字也必须向上舍入
      for (; ++xc[--sd] > 9;) {
        xc[sd] = 0;
        if (sd === 0) {
          ++x.e;
          xc.unshift(1);
          break;
        }
      }
    }

    // 移除尾随零
    for (sd = xc.length; !xc[--sd];) xc.pop();
  }

  return x;
}
