import type { BigInstance } from './types';

/**
 * 返回表示 Big x 值的字符串，使用普通或指数表示法
 * 此函数被 toExponential, toFixed, toJSON, toPrecision, toString 和 valueOf 方法使用
 * @param x - Big 数字实例
 * @param doExponential - 是否使用指数表示法
 * @param isNonzero - 是否为零值，用于决定是否显示负号
 * @returns 格式化后的字符串
 */
export function stringify(x: BigInstance, doExponential: boolean, isNonzero: boolean): string {
  let exponent = x.e;
  let string = x.c.join('');
  const length = string.length;

  // 指数表示法？
  if (doExponential) {
    string = string.charAt(0) + (length > 1 ? '.' + string.slice(1) : '') + (exponent < 0 ? 'e' : 'e+') + exponent;

  // 普通表示法
  } else if (exponent < 0) {
    for (; ++exponent;) string = '0' + string;
    string = '0.' + string;
  } else if (exponent > 0) {
    if (++exponent > length) {
      for (exponent -= length; exponent--;) string += '0';
    } else if (exponent < length) {
      string = string.slice(0, exponent) + '.' + string.slice(exponent);
    }
  } else if (length > 1) {
    string = string.charAt(0) + '.' + string.slice(1);
  }

  return x.s < 0 && isNonzero ? '-' + string : string;
}
