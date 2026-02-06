if (typeof test === 'undefined') {
  try {
    require('../test.cjs');
  } catch (e) {
    require('../test');
  }
}

test('链式调用 (chaining)', function () {

  // 测试支持链式调用的方法
  function t(description, func, expected) {
    try {
      const result = func();
      const resultStr = typeof result === 'string' ? result : String(result);
      const expectedStr = String(expected);
      test.areEqual(expectedStr, resultStr);
    } catch (e) {
      test.write('\n  测试失败: ' + description);
      test.write('\n  错误: ' + e.message);
      ++test.count;
    }
  }

  // 基本链式调用
  t('基本链式调用：加法和乘法', function () {
    return new Big(10).plus(5).times(2).toString();
  }, '30');

  t('链式调用：除法和加法', function () {
    return new Big(10).div(3).plus(2).toString();
  }, '5.33333333333333333333');

  t('链式调用：减法和乘法', function () {
    return new Big(20).minus(5).times(3).toString();
  }, '45');

  // 复杂链式调用
  t('复杂链式调用：多个运算', function () {
    return new Big(100)
      .div(4)      // 25
      .times(3)    // 75
      .minus(25)   // 50
      .plus(50)    // 100
      .div(2)      // 50
      .toString();
  }, '50');

  // 链式调用与舍入
  t('链式调用：包含舍入', function () {
    return new Big(10)
      .div(3)
      .round(2)
      .toString();
  }, '3.33');

  t('链式调用：包含精度控制', function () {
    return new Big(123.456789)
      .prec(4)
      .times(2)
      .toString();
  }, '246.9');

  // 链式调用与数学函数
  t('链式调用：平方根', function () {
    return new Big(16)
      .sqrt()
      .times(2)
      .toString();
  }, '8');

  t('链式调用：幂运算', function () {
    return new Big(2)
      .pow(3)
      .plus(1)
      .toString();
  }, '9');

  t('链式调用：绝对值', function () {
    return new Big(-10)
      .abs()
      .times(2)
      .toString();
  }, '20');

  t('链式调用：取负', function () {
    return new Big(10)
      .neg()
      .abs()
      .toString();
  }, '10');

  t('链式调用：取模', function () {
    return new Big(17)
      .mod(5)
      .times(2)
      .toString();
  }, '4');

  // 链式调用与格式化
  t('链式调用：最终转换为字符串', function () {
    return new Big(10)
      .div(3)
      .round(2)
      .toFixed(2);
  }, '3.33');

  t('链式调用：最终转换为指数形式', function () {
    return new Big(1234)
      .times(1000)
      .toExponential(2);
  }, '1.23e+6');

  // 验证链式调用不会修改原实例
  t('链式调用：不修改原实例', function () {
    const x = new Big(10);
    x.plus(5).times(2);
    return x.toString();
  }, '10');

  // 长链式调用
  t('长链式调用', function () {
    return new Big(1)
      .plus(1)      // 2
      .times(2)     // 4
      .div(2)       // 2
      .pow(3)       // 8
      .sqrt()       // 2.828...
      .round(2)     // 2.83
      .toString();
  }, '2.83');

  // 链式调用与别名方法
  t('链式调用：使用别名 add', function () {
    return new Big(10)
      .add(5)
      .mul(2)
      .toString();
  }, '30');

  t('链式调用：使用别名 sub', function () {
    return new Big(20)
      .sub(5)
      .times(2)
      .toString();
  }, '30');

  // 边界情况
  t('链式调用：零值', function () {
    return new Big(0)
      .plus(5)
      .minus(5)
      .toString();
  }, '0');

  t('链式调用：负数', function () {
    return new Big(-10)
      .abs()
      .times(2)
      .toString();
  }, '20');

  // 验证不能链式调用的方法
  test.isTrue(new Big(10).eq(10), '比较方法不能链式调用：eq 返回 boolean');
  test.isTrue(new Big(10).gt(5), '比较方法不能链式调用：gt 返回 boolean');
  test.areEqual('10', new Big(10).toString(), '格式化方法不能链式调用：toString 返回 string');
  test.areEqual(10, new Big(10).toNumber(), '格式化方法不能链式调用：toNumber 返回 number');

  // 混合使用：链式调用后使用非链式方法
  t('混合使用：链式调用后比较', function () {
    const x = new Big(10).plus(5).times(2);
    return x.gt(20);
  }, true);

  t('混合使用：链式调用后转换为数字', function () {
    const x = new Big(10).div(2).plus(5);
    return x.toNumber();
  }, 10);

});
