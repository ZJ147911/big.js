import typescript from '@rollup/plugin-typescript';
import { nodeResolve } from '@rollup/plugin-node-resolve';

export default [
  // ESM 格式
  {
    input: 'src/index.ts',
    output: {
      file: 'big.js',
      format: 'es',
      sourcemap: true,
      exports: 'default',
      banner: `/*
 *  big.js v7.0.1
 *  一个小型、快速、易用的任意精度十进制算术库
 *  Copyright (c) 2025 Michael Mclaughlin
 *  https://github.com/MikeMcl/big.js/LICENCE.md
 */`
    },
    plugins: [
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false,
        declarationMap: false,
        sourceMap: true,
        importHelpers: false
      }),
      nodeResolve()
    ]
  },
  // UMD 格式
  {
    input: 'src/index.ts',
    output: {
      file: 'big.min.js',
      format: 'umd',
      name: 'Big',
      sourcemap: true,
      exports: 'default',
      banner: `/*
 *  big.js v7.0.1
 *  一个小型、快速、易用的任意精度十进制算术库
 *  Copyright (c) 2025 Michael Mclaughlin
 *  https://github.com/MikeMcl/big.js/LICENCE.md
 */`
    },
    plugins: [
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false,
        declarationMap: false,
        sourceMap: true,
        importHelpers: false
      }),
      nodeResolve()
    ]
  }
];
