const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/tokens.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const context = { exports: {} };
vm.runInNewContext(code, context);
const { unit, completion } = context.exports;
assert.equal(unit(Infinity), 0);
assert.equal(unit(-2), 0);
assert.equal(unit(3), 1);
assert.equal(completion(1, 0), 0);
assert.equal(completion(1, 3), 1 / 3);
assert.equal(completion(-1, 3), 0);
assert.equal(completion(9, 3), 1);
assert.equal(completion(NaN, 3), 0);
console.log('8 progress boundary checks passed.');

const revealSource = fs.readFileSync(path.join(__dirname, '../src/shared-element.ts'), 'utf8');
const revealContext = { exports: {} };
vm.runInNewContext(ts.transpileModule(revealSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, revealContext);
const { coverPullbackGeometry, samplePullback, sharedElementPresets } = revealContext.exports;
let revealCases = 0;
for (const stage of [{ width: 1024, height: 680 }, { width: 320, height: 750 }]) {
  const frame = { x: stage.width * .5, y: 40, width: stage.width * .4, height: 500 };
  const element = { x: 12, y: 90, width: frame.width - 24, height: 115 };
  const g = coverPullbackGeometry(stage, frame, element);
  assert.ok(g);
  const cx = frame.x + frame.width / 2 + g.translateX + (element.x + element.width / 2 - frame.width / 2) * g.scale;
  const cy = frame.y + frame.height / 2 + g.translateY + (element.y + element.height / 2 - frame.height / 2) * g.scale;
  assert.ok(Math.abs(cx - stage.width / 2) < 1e-6 && Math.abs(cy - stage.height / 2) < 1e-6);
  assert.ok(element.width * g.scale >= stage.width && element.height * g.scale >= stage.height);
  assert.ok(samplePullback(g, .5).scale < g.scale && samplePullback(g, .5).scale > 1);
  assert.equal(samplePullback(g, 1).scale, 1);
  assert.equal(samplePullback(g, 0, true).scale, 1);
  revealCases += 5;
}
assert.equal(coverPullbackGeometry({ width: 0, height: 500 }, { x: 0, y: 0, width: 100, height: 300 }, { x: 0, y: 0, width: 20, height: 20 }), null);
assert.equal(coverPullbackGeometry({ width: 300, height: 500 }, { x: 0, y: 0, width: 100, height: 300 }, { x: 90, y: 0, width: 20, height: 20 }), null);
assert.equal(samplePullback(null, NaN).scale, 1);
assert.equal(sharedElementPresets.length, 4);
console.log(`${revealCases + 4} shared-element geometry, coverage, reduction and preset checks passed.`);

const sceneContext = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/section-scenes.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, sceneContext);
const { inspectionSceneState, receiptSceneState, documentSceneState } = sceneContext.exports;
assert.equal(new Set(sharedElementPresets.map(n => n.animation)).size, 4);
assert.equal(inspectionSceneState(0).detail, 0);
assert.equal(inspectionSceneState(1).secondNote, 1);
assert.ok(inspectionSceneState(.55).firstNote > inspectionSceneState(.55).secondNote);
assert.equal(receiptSceneState(0).scanOpacity, 0);
assert.ok(receiptSceneState(.3).scanOpacity > .99);
assert.equal(receiptSceneState(1).scanOpacity, 0);
assert.equal(receiptSceneState(1).result, 1);
assert.equal(receiptSceneState(0, true).scanOpacity, 0);
assert.equal(receiptSceneState(0, true).result, 1);
assert.equal(documentSceneState(0).folder, 0);
assert.equal(documentSceneState(1).label, 1);
assert.ok(documentSceneState(.5).folder > documentSceneState(.5).label);
assert.equal(documentSceneState(0, true).filing, 1);
assert.equal(inspectionSceneState(NaN).detail, 0);
console.log('15 distinct-scene sequencing, scan, filing and reduced-motion checks passed.');

const navigationSource = fs.readFileSync(path.join(__dirname, '../src/navigation.ts'), 'utf8');
const navigationCode = ts.transpileModule(navigationSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const navigationContext = { exports: {}, require: name => {
  if (name === './tokens') return context.exports;
  if (name === './preferences') return { useMotionPreferences: () => ({ reduced: true, foreground: false }) };
  throw new Error('Unexpected runtime dependency: ' + name);
} };
vm.runInNewContext(navigationCode, navigationContext);
const { navigationTransition } = navigationContext.exports;
for (const kind of ['detail', 'sheet', 'viewer', 'completion']) {
  assert.equal(navigationTransition(kind, true).animation, 'none');
  assert.equal(navigationTransition(kind, false).gestureEnabled, true);
}
assert.equal(navigationTransition('detail', false).animation, 'default');
assert.equal(navigationTransition('sheet', false).presentation, 'formSheet');
assert.equal(navigationTransition('viewer', false).presentation, 'fullScreenModal');
assert.equal(navigationTransition('completion', false).animation, 'fade');
assert.equal(navigationContext.exports.useNavigationTransition('detail').animation, 'none');
console.log('13 navigation policy checks passed. Native gesture execution still needs device testing.');

const uiSource = fs.readFileSync(path.join(__dirname, '../src/ui-tokens.ts'), 'utf8');
const uiCode = ts.transpileModule(uiSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const uiContext = { exports: {} };
vm.runInNewContext(uiCode, uiContext);
const indices = uiContext.exports.sectionHeaderIndices;
assert.equal(JSON.stringify(indices(0)), '[]');
assert.equal(JSON.stringify(indices(1)), '[1]');
assert.equal(JSON.stringify(indices(3)), '[1,3,5]');
assert.equal(JSON.stringify(indices(-1)), '[]');
assert.equal(JSON.stringify(indices(1.5)), '[]');
assert.equal(JSON.stringify(indices(Infinity)), '[]');
assert.equal(indices(1000).at(-1), 1999);
assert.throws(() => indices(1001));
console.log('8 sticky-section boundary checks passed.');
