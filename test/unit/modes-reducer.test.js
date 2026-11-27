import {test} from 'node:test';
import assert from 'node:assert';
import Modes from '../../src/lib/modes';
import reducer, {changeMode} from '../../src/reducers/modes';

test('initialState', () => {
    let defaultState;
    assert.ok(reducer(defaultState /* state */, {type: 'anything'} /* action */) in Modes);
});

test('changeMode', () => {
    let defaultState;
    assert.strictEqual(reducer(defaultState /* state */, changeMode(Modes.ERASER) /* action */), Modes.ERASER);
    assert.strictEqual(reducer(Modes.ERASER /* state */, changeMode(Modes.ERASER) /* action */), Modes.ERASER);
    assert.strictEqual(reducer(Modes.BRUSH /* state */, changeMode(Modes.ERASER) /* action */), Modes.ERASER);
});

test('invalidChangeMode', () => {
    assert.strictEqual(reducer(Modes.BRUSH /* state */, changeMode('non-existant mode') /* action */), Modes.BRUSH);
    assert.strictEqual(reducer(Modes.BRUSH /* state */, changeMode() /* action */), Modes.BRUSH);
});
