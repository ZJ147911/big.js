if (typeof test === 'undefined') {
  try {
    require('../test.cjs');
  } catch (e) {
    require('../test');
  }
}

test('静态属性 (static properties)', function () {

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

  // 保存原始值
  const originalDP = Big.DP;
  const originalRM = Big.RM;
  const originalNE = Big.NE;
  const originalPE = Big.PE;
  const originalStrict = Big.strict;

  // 测试 DP
  test.isTrue(Big.DP === 20, 'DP 默认值');

  t('设置 DP 影响除法结果', function () {
    Big.DP = 5;
    const result = new Big(1).div(3).toString();
    Big.DP = originalDP;
    return result;
  }, '0.33333');

  // 测试 RM
  test.isTrue(Big.RM === 1, 'RM 默认值');
  test.isTrue(Big.roundDown === 0, 'RM roundDown');
  test.isTrue(Big.roundHalfUp === 1, 'RM roundHalfUp');
  test.isTrue(Big.roundHalfEven === 2, 'RM roundHalfEven');
  test.isTrue(Big.roundUp === 3, 'RM roundUp');

  t('设置 RM 影响舍入', function () {
    Big.DP = 1;
    Big.RM = Big.roundDown;
    const result1 = new Big(1.55).div(1).toString();
    Big.RM = Big.roundHalfUp;
    const result2 = new Big(1.55).div(1).toString();
    Big.DP = originalDP;
    Big.RM = originalRM;
    return result1 === '1.5' && result2 === '1.6';
  }, true);

  // 测试 NE
  test.isTrue(Big.NE === -7, 'NE 默认值');

  t('NE 影响 toString', function () {
    Big.NE = -3;
    const result = new Big(0.0001).toString();
    Big.NE = originalNE;
    return result;
  }, '0.0001');

  t('NE 影响 toString（指数形式）', function () {
    Big.NE = -3;
    const result = new Big(0.00001).toString();
    Big.NE = originalNE;
    return result;
  }, '1e-5');

  // 测试 PE
  test.isTrue(Big.PE === 21, 'PE 默认值');

  t('PE 影响 toString', function () {
    Big.PE = 3;
    const result = new Big(1234).toString();
    Big.PE = originalPE;
    return result;
  }, '1.234e+3');

  // 测试 strict
  test.isTrue(Big.strict === false, 'strict 默认值');

  Big.strict = true;
  test.isException(function () {
    new Big(123);
  }, 'strict 模式禁止数字');
  Big.strict = originalStrict;

  // 恢复原始值
  Big.DP = originalDP;
  Big.RM = originalRM;
  Big.NE = originalNE;
  Big.PE = originalPE;
  Big.strict = originalStrict;

});
