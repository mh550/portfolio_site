// Types for Jest's globals, so `npx tsc --noEmit` checks the tests too (the repo has no @types/jest).
// Type-only: @jest/globals ships with jest; the jest-dom import adds its matchers to `expect`.
// tsconfig includes this file, so app code also sees these names as types; Jest still provides them only in tests.
// If @types/jest is ever added, delete this file (its `declare var`s would clash with these `const`s).
import type * as JestGlobals from '@jest/globals';
import type * as JestMock from 'jest-mock';
import type {} from '@testing-library/jest-dom/jest-globals';

declare global {
  const describe: typeof JestGlobals.describe;
  const it: typeof JestGlobals.it;
  const test: typeof JestGlobals.test;
  const expect: typeof JestGlobals.expect;
  const beforeAll: typeof JestGlobals.beforeAll;
  const beforeEach: typeof JestGlobals.beforeEach;
  const afterAll: typeof JestGlobals.afterAll;
  const afterEach: typeof JestGlobals.afterEach;
  const jest: typeof JestGlobals.jest;
  // The type-only half of `jest` (`jest.Mock`, `jest.Mocked`, ...): `typeof` carries the value above but not the
  // namespace @jest/globals merges into it, so it is mirrored here from jest-mock, which jest also ships.
  namespace jest {
    type Mock<T extends JestMock.FunctionLike = JestMock.UnknownFunction> = JestMock.Mock<T>;
    type Mocked<T extends object> = JestMock.Mocked<T>;
    type MockedClass<T extends JestMock.ClassLike> = JestMock.MockedClass<T>;
    type MockedFunction<T extends JestMock.FunctionLike> = JestMock.MockedFunction<T>;
    type MockedObject<T extends object> = JestMock.MockedObject<T>;
    type Replaced<T> = JestMock.Replaced<T>;
    type Spied<T extends JestMock.ClassLike | JestMock.FunctionLike> = JestMock.Spied<T>;
    type SpiedClass<T extends JestMock.ClassLike> = JestMock.SpiedClass<T>;
    type SpiedFunction<T extends JestMock.FunctionLike> = JestMock.SpiedFunction<T>;
    type SpiedGetter<T> = JestMock.SpiedGetter<T>;
    type SpiedSetter<T> = JestMock.SpiedSetter<T>;
  }
}
