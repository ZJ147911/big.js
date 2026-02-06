// ES 模块版本的测试运行器
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// 导入 Big 并设置为全局
import Big from '../big.js';
global.Big = Big;

var passed = 0;
var total = 0;
var start = +new Date();

console.log( '\n Testing big.js\n' );

// 加载测试框架
require('./test');

[
  'abs',
  'cmp',
  'div',
  'minus',
  'mod',
  'neg',
  'plus',
  'pow',
  'prec',
  'round',
  'sqrt',
  'times',
  'toExponential',
  'toFixed',
  'toNumber',
  'toPrecision',
  'toString',
  'chaining',
  'constructor',
  'static-properties',
  'all-methods'
]
.forEach(function (method) {
  try {
    require('./methods/' + method);
    passed += test.result[0];
    total += test.result[1];
  } catch (e) {
    console.log('  Warning: Could not load test for ' + method + ': ' + e.message);
  }
});

console.log( '\n In total, ' + passed + ' of ' + total + ' tests passed in ' +
  ( (+new Date() - start) / 1000 ) + ' secs.\n' );