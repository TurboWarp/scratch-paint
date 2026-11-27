import {test} from 'node:test';
import assert from 'node:assert';
import Formats from '../../src/lib/format';
import reducer, {changeFormat} from '../../src/reducers/format';
import {undo, redo} from '../../src/reducers/undo';

test('initialState', () => {
    let defaultState;
    assert.strictEqual(reducer(defaultState /* state */, {type: 'anything'} /* action */), null);
});

test('changeFormat', () => {
    let defaultState;
    assert.strictEqual(reducer(defaultState /* state */, changeFormat(Formats.BITMAP) /* action */), Formats.BITMAP);
    assert.strictEqual(reducer(Formats.BITMAP /* state */, changeFormat(Formats.BITMAP) /* action */), Formats.BITMAP);
    assert.strictEqual(reducer(Formats.BITMAP /* state */, changeFormat(Formats.VECTOR) /* action */), Formats.VECTOR);
});

test('undoRedoChangeFormat', () => {
    let defaultState;
    let reduxState = reducer(defaultState /* state */, changeFormat(Formats.BITMAP) /* action */);
    assert.strictEqual(reduxState, Formats.BITMAP);
    reduxState = reducer(reduxState /* state */, undo(Formats.BITMAP_SKIP_CONVERT) /* action */);
    assert.strictEqual(reduxState, Formats.BITMAP_SKIP_CONVERT);
    reduxState = reducer(reduxState /* state */, redo(Formats.VECTOR_SKIP_CONVERT) /* action */);
    assert.strictEqual(reduxState, Formats.VECTOR_SKIP_CONVERT);
});

test('invalidChangeMode', () => {
    assert.strictEqual(
        reducer(Formats.BITMAP /* state */, changeFormat('non-existant mode') /* action */),
        Formats.BITMAP
    );
    assert.strictEqual(reducer(Formats.BITMAP /* state */, changeFormat() /* action */), Formats.BITMAP);
});
