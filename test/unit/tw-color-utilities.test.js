import {test} from 'node:test';
import assert from 'node:assert';

import {makeAlphaComponent, colorToHex} from '../../src/lib/tw-color-utils';

test('makeAlphaComponent', () => {
    assert.strictEqual(makeAlphaComponent(0), '00');
    assert.strictEqual(makeAlphaComponent(1 / 255), '01');
    assert.strictEqual(makeAlphaComponent(254 / 255), 'fe');
    assert.strictEqual(makeAlphaComponent(1), 'ff');
});

test('colorToHex', () => {
    assert.strictEqual(colorToHex('#abcdef'), '#abcdef');
    assert.strictEqual(colorToHex('#12345ffF'), '#12345f');
    assert.strictEqual(colorToHex('#347AA1fe'), '#347aa1fe');
    assert.strictEqual(colorToHex('#abcdef00'), '#abcdef00');
    assert.strictEqual(colorToHex('#00000000'), '#00000000');
    assert.strictEqual(colorToHex('#aB0'), '#aabb00');
    assert.strictEqual(colorToHex('#bb3f'), '#bbbb33');
    assert.strictEqual(colorToHex('#0000'), '#00000000');
    assert.strictEqual(colorToHex('rgb(25, 80, 250)'), '#1950fa');
    assert.strictEqual(colorToHex('something invalid'), '#00000000');
    assert.strictEqual(colorToHex('red'), '#ff0000');
});
