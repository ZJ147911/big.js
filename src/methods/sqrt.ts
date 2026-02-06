import { NAME } from '../constants';
import { round } from '../round';
import { stringify } from '../stringify';
import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 的平方根，必要时舍入
 * 最多保留 Big.DP 位小数，使用舍入模式 Big.RM
 * @param x - Big 数字实例（必须为非负数）
 * @returns 新的 Big 实例，值为 x 的平方根
 * @throws 如果 x 为负数，抛出错误
 */
export function sqrt(x: BigInstance): BigInstance {
  let result: BigInstance, coeffString: string, previousResult: BigInstance;
  const Big = x.constructor as any;
  const xSign = x.s;
  let xExp = x.e;
  const half = new Big('0.5') as BigInstance;

  // 零？
  if (!x.c[0]) return new Big(x) as BigInstance;

  // 负数？
  if (xSign < 0) {
    throw Error(NAME + 'No square root');
  }

  // 估算
  let sqrtValue = Math.sqrt(+stringify(x, true, true));

  // Math.sqrt 下溢/上溢？
  // 重新估算：将 x 系数作为整数传递给 Math.sqrt，然后调整结果指数
  if (sqrtValue === 0 || !isFinite(sqrtValue)) {
    coeffString = x.c.join('');
    if (!((coeffString.length + xExp) & 1)) coeffString += '0';
    sqrtValue = Math.sqrt(+coeffString);
    xExp = ((xExp + 1) / 2 | 0) - ((xExp < 0 || (xExp & 1)) ? 1 : 0);
    if (!isFinite(sqrtValue)) {
      result = new Big('5e' + xExp) as BigInstance;
    } else {
      const expStr = sqrtValue.toExponential();
      result = new Big(expStr.slice(0, expStr.indexOf('e') + 1) + xExp) as BigInstance;
    }
  } else {
    result = new Big(sqrtValue + '') as BigInstance;
  }

  const precision = result.e + (Big.DP += 4);

  const div = (x.constructor as any).prototype.div;
  const plus = (x.constructor as any).prototype.plus;
  const times = (x.constructor as any).prototype.times;

  // 牛顿-拉夫逊迭代
  do {
    previousResult = result;
    const divResult = div.call(x, previousResult);
    const plusResult = plus.call(previousResult, divResult);
    result = times.call(half, plusResult) as BigInstance;
  } while (previousResult.c.slice(0, precision).join('') !== result.c.slice(0, precision).join(''));

  return round(result, (Big.DP -= 4) + result.e + 1, Big.RM);
}
