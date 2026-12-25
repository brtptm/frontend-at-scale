/**
 * Starter dependency rules for the layout in references/structure.md.
 * Layers:  app -> modules -> shared -> core -> design system
 * Replace SRC and DS with your paths. Every rule is an error; record old violations with
 * `depcruise --output-type baseline` and run with `--ignore-known`. That file only shrinks.
 * @type {import('dependency-cruiser').IConfiguration}
 */
const SRC = '^src';
const DS = '^packages/ds/src';
const TEST = '[.](?:spec|test|stories)[.](?:js|jsx|ts|tsx)$';

export default {
  extends: 'dependency-cruiser/configs/recommended-strict',
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'core-is-foundation',
      severity: 'error',
      comment: 'core imports no feature, shared code or shell.',
      from: { path: `${SRC}/core/` },
      to: { path: `${SRC}/(app|routes|modules|shared)/` },
    },
    {
      name: 'shared-not-modules',
      severity: 'error',
      from: { path: `${SRC}/shared/` },
      to: { path: `${SRC}/(app|routes|modules)/` },
    },
    {
      name: 'modules-not-app',
      severity: 'error',
      from: { path: `${SRC}/modules/` },
      to: { path: `${SRC}/(app|routes)/` },
    },
    {
      name: 'ds-is-standalone',
      severity: 'error',
      comment: 'The design system imports no app code.',
      from: { path: DS },
      to: { path: SRC },
    },
    {
      name: 'module-through-index-only',
      severity: 'error',
      comment: 'Another module is reachable only through its index.ts.',
      from: { path: `${SRC}/modules/([^/]+)/` },
      to: {
        path: `${SRC}/modules/([^/]+)/.+`,
        pathNot: [`${SRC}/modules/$1/`, `${SRC}/modules/[^/]+/index\\.ts$`],
      },
    },
    {
      name: 'app-uses-module-index-only',
      severity: 'error',
      from: { path: `${SRC}/(app|shared|core)/` },
      to: { path: `${SRC}/modules/[^/]+/.+`, pathNot: `${SRC}/modules/[^/]+/index\\.ts$` },
    },
    {
      name: 'model-is-pure',
      severity: 'error',
      comment: 'model/ holds types, schemas and pure logic: no React, UI or requests.',
      from: { path: `${SRC}/modules/.+/model/`, pathNot: TEST },
      to: { path: ['^node_modules/react', `${SRC}/modules/.+/(components|pages|hooks|api)/`], dependencyTypesNot: ['type-only'] },
    },
    {
      name: 'api-not-ui',
      severity: 'error',
      from: { path: `${SRC}/modules/.+/api/`, pathNot: TEST },
      to: { path: `${SRC}/modules/.+/(components|pages|hooks)/` },
    },
    {
      name: 'hooks-not-components',
      severity: 'error',
      from: { path: `${SRC}/modules/.+/hooks/`, pathNot: TEST },
      to: { path: `${SRC}/modules/.+/(components|pages)/` },
    },
    {
      name: 'not-to-pages',
      severity: 'error',
      comment: 'Only routes import pages.',
      from: { path: `${SRC}/modules/`, pathNot: [TEST, '/pages/'] },
      to: { path: `${SRC}/modules/.+/pages/` },
    },
    {
      name: 'test-support-only-from-tests',
      severity: 'error',
      from: { path: SRC, pathNot: [TEST, '/test/'] },
      to: { path: `${SRC}/modules/[^/]+/test/` },
    },
    {
      name: 'no-dead-code',
      severity: 'error',
      comment: 'Every file is reachable from the entry, a route or a module index.',
      from: { path: [`${SRC}/main\\.tsx$`, `${SRC}/routes/`, `${SRC}/modules/[^/]+/index\\.ts$`] },
      to: { path: SRC, pathNot: [TEST, '/test/', '\\.d\\.ts$'], reachable: false },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'types', 'default'] },
  },
};
