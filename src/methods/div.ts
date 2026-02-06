import { MAX_DP, INVALID_DP, DIV_BY_ZERO } from '../constants';
import { round } from '../round';
import type { BigInstance } from '../types';

/**
 * 返回一个新 Big，其值为当前 Big 除以 Big y 的值，必要时舍入
 * 最多保留 Big.DP 位小数，使用舍入模式 Big.RM
 * @param x - 被除数 Big 数字实例
 * @param y - 除数 Big 数字实例或可转换为 Big 的值
 * @returns 新的 Big 实例，值为 x / y
 */
export function div(x: BigInstance, y: BigInstance | number | string | bigint): BigInstance {
  const Big = x.constructor as any;
  const dividend = x.c;                  // 被除数
  const yInstance = new Big(y as any) as BigInstance;
  const divisor = yInstance.c;   // 除数
  const resultSign = x.s == yInstance.s ? 1 : -1;
  const dp = Big.DP;

  if (dp !== ~~dp || dp < 0 || dp > MAX_DP) {
    throw Error(INVALID_DP);
  }

  // 除数为零？
  if (!divisor[0]) {
    throw Error(DIV_BY_ZERO);
  }

  // 被除数为 0？返回 +-0
  if (!dividend[0]) {
    yInstance.s = resultSign;
    yInstance.c = [yInstance.e = 0];
    return yInstance;
  }

  let divisorLength: number, divisorWithZero: number[], digit: number, comparison: number = 0, remainderIndex: number;
  const divisorWithLeadingZero = divisor.slice();
  let dividendIndex = divisorLength = divisor.length;
  const dividendLength = dividend.length;
  let remainder = dividend.slice(0, divisorLength);   // 余数
  let remainderLength = remainder.length;
  const quotient = yInstance;                // 商
  const quotientCoeff: number[] = [];
  quotient.c = quotientCoeff;
  let quotientIndex = 0;
  let precision = dp + (quotient.e = x.e - yInstance.e) + 1;    // 结果的精度

  quotient.s = resultSign;
  let precisionLimit = precision < 0 ? 0 : precision;

  // 创建带前导零的除数版本
  divisorWithLeadingZero.unshift(0);

  // 添加零使余数与除数一样长
  for (; remainderLength++ < divisorLength;) remainder.push(0);

  do {

    // digit 是除数进入当前余数的次数
    for (digit = 0; digit < 10; digit++) {

      // 比较除数和余数
      if (divisorLength != (remainderLength = remainder.length)) {
        comparison = divisorLength > remainderLength ? 1 : -1;
      } else {
        comparison = 0;
        for (remainderIndex = 0; remainderIndex < divisorLength; remainderIndex++) {
          if (divisor[remainderIndex] != remainder[remainderIndex]) {
            comparison = divisor[remainderIndex] > remainder[remainderIndex] ? 1 : -1;
            break;
          }
        }
      }

      // 如果除数 < 余数，从余数中减去除数
      if (comparison < 0) {

        // 余数不能比除数长超过 1 位
        // 使用带额外前导零的除数来等长？
        const divisorToUse = remainderLength == divisorLength ? divisor : divisorWithLeadingZero;
        for (let remainderPos = remainderLength; remainderPos;) {
          remainderPos--;
          if (remainder[remainderPos] < divisorToUse[remainderPos]) {
            remainderIndex = remainderPos;
            for (; remainderIndex && !remainder[--remainderIndex];) remainder[remainderIndex] = 9;
            --remainder[remainderIndex];
            remainder[remainderPos] += 10;
          }
          remainder[remainderPos] -= divisorToUse[remainderPos];
        }

        for (; !remainder[0];) remainder.shift();
      } else {
        break;
      }
    }

    // 将数字 digit 添加到结果数组
    quotientCoeff[quotientIndex++] = (comparison !== 0) ? digit : ++digit;

    // 更新余数
    if (remainder[0] && comparison) remainder[remainderLength] = dividend[dividendIndex] || 0;
    else remainder = [dividend[dividendIndex]];

  } while ((dividendIndex++ < dividendLength || remainder[0] !== undefined) && precisionLimit--);

  // 前导零？如果结果只是零（quotientIndex == 1），不要移除
  if (!quotientCoeff[0] && quotientIndex != 1) {

    // 不能有超过一个零
    quotientCoeff.shift();
    quotient.e--;
    precision--;
  }

  // 舍入？
  if (quotientIndex > precision) round(quotient, precision, Big.RM, remainder[0] !== undefined);

  return quotient;
}
