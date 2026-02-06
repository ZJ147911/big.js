import { NUMERIC, INVALID } from './constants';
import type { BigInstance } from './types';

/**
 * 解析传递给 Big 构造函数的数字或字符串值
 * @param x - Big 数字实例，将被填充解析结果
 * @param n - 要解析的数值字符串
 * @returns 解析后的 Big 实例（即 x）
 * @throws 如果 n 不是有效的数字字符串，抛出错误
 */
export function parse(x: BigInstance, n: string): BigInstance {
  let exponent: number, index: number, numberLength: number;

  if (!NUMERIC.test(n)) {
    throw Error(INVALID + 'number');
  }

  // 确定符号
  x.s = n.charAt(0) == '-' ? (n = n.slice(1), -1) : 1;

  // 小数点？
  if ((exponent = n.indexOf('.')) > -1) n = n.replace('.', '');

  // 指数形式？
  if ((index = n.search(/e/i)) > 0) {

    // 确定指数
    if (exponent < 0) exponent = index;
    exponent += +n.slice(index + 1);
    n = n.substring(0, index);
  } else if (exponent < 0) {

    // 整数
    exponent = n.length;
  }

  numberLength = n.length;

  // 确定前导零
  for (index = 0; index < numberLength && n.charAt(index) == '0';) ++index;

  if (index == numberLength) {

    // 零
    x.c = [x.e = 0];
  } else {

    // 确定尾随零
    for (; numberLength > 0 && n.charAt(--numberLength) == '0';);
    x.e = exponent - index - 1;
    x.c = [];

    // 将字符串转换为数字数组，去除前导/尾随零
    for (exponent = 0; index <= numberLength;) x.c[exponent++] = +n.charAt(index++);
  }

  return x;
}
