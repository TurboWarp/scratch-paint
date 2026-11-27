import {test} from 'node:test';
import assert from 'node:assert';
import brushReducer, {changeBrushSize} from '../../src/reducers/brush-mode';
import eraserReducer, {changeBrushSize as changeEraserSize} from '../../src/reducers/eraser-mode';

test('initialState', () => {
    let defaultState;

    assert.notStrictEqual(typeof brushReducer(defaultState /* state */, {type: 'anything'} /* action */), 'undefined');
    assert.ok(brushReducer(defaultState /* state */, {type: 'anything'} /* action */).brushSize > 0);

    assert.ok(eraserReducer(defaultState /* state */, {type: 'anything'} /* action */));
    assert.ok(eraserReducer(defaultState /* state */, {type: 'anything'} /* action */).brushSize > 0);
});

test('changeBrushSize', () => {
    let defaultState;
    
    const newBrushSize = 8078;

    assert.deepStrictEqual(
        brushReducer(defaultState /* state */, changeBrushSize(newBrushSize) /* action */),
        {brushSize: newBrushSize}
    );
    assert.deepStrictEqual(
        brushReducer(1 /* state */, changeBrushSize(newBrushSize) /* action */),
        {brushSize: newBrushSize}
    );

    assert.deepStrictEqual(
        eraserReducer(defaultState /* state */, changeEraserSize(newBrushSize) /* action */),
        {brushSize: newBrushSize}
    );
    assert.deepStrictEqual(
        eraserReducer(1 /* state */, changeEraserSize(newBrushSize) /* action */),
        {brushSize: newBrushSize}
    );
});

test('invalidChangeBrushSize', () => {
    const origState = {brushSize: 1};

    assert.strictEqual(
        brushReducer(origState /* state */, changeBrushSize('invalid argument') /* action */),
        origState
    );
    assert.strictEqual(brushReducer(origState /* state */, changeBrushSize() /* action */), origState);

    assert.strictEqual(
        eraserReducer(origState /* state */, changeEraserSize('invalid argument') /* action */),
        origState
    );
    assert.strictEqual(eraserReducer(origState /* state */, changeEraserSize() /* action */), origState);
});
