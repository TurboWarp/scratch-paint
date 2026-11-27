import {test} from 'node:test';
import assert from 'node:assert';
import strokeWidthReducer, {
    MAX_STROKE_WIDTH, changeStrokeWidth
} from '../../src/reducers/stroke-width';
import {setSelectedItems} from '../../src/reducers/selected-items';
import {mockPaperRootItem} from '../helpers/paper-mocks';

test('initialState', () => {
    let defaultState;

    assert.notStrictEqual(
        typeof strokeWidthReducer(defaultState /* state */, {type: 'anything'} /* action */),
        'undefined'
    );
    assert.ok(strokeWidthReducer(defaultState /* state */, {type: 'anything'} /* action */) >= 0);
});

test('changestrokeWidth', () => {
    let defaultState;
    const newstrokeWidth = 23;

    assert.deepStrictEqual(
        strokeWidthReducer(defaultState /* state */, changeStrokeWidth(newstrokeWidth) /* action */),
        newstrokeWidth
    );
    assert.deepStrictEqual(
        strokeWidthReducer(1 /* state */, changeStrokeWidth(newstrokeWidth) /* action */),
        newstrokeWidth
    );
    assert.deepStrictEqual(strokeWidthReducer(1 /* state */, changeStrokeWidth(-1) /* action */), 0);
    assert.deepStrictEqual(
        strokeWidthReducer(1 /* state */, changeStrokeWidth(453452352) /* action */),
        MAX_STROKE_WIDTH
    );
});

test('changeStrokeWidthViaSelectedItems', () => {
    let defaultState;

    const strokeWidth1 = 6;
    let strokeWidth2; // no outline
    let selectedItems = [mockPaperRootItem({strokeColor: '#000', strokeWidth: strokeWidth1})];
    assert.deepStrictEqual(
        strokeWidthReducer(defaultState /* state */, setSelectedItems(selectedItems) /* action */),
        strokeWidth1
    );
    selectedItems = [mockPaperRootItem({strokeColor: '#000', strokeWidth: strokeWidth2})];
    assert.deepStrictEqual(
        strokeWidthReducer(defaultState /* state */, setSelectedItems(selectedItems) /* action */),
        0
    ); // Convert no outline to stroke width 0
    selectedItems = [mockPaperRootItem({strokeColor: '#000', strokeWidth: strokeWidth1}),
        mockPaperRootItem({strokeColor: '#000', strokeWidth: strokeWidth2})];
    assert.deepStrictEqual(
        strokeWidthReducer(defaultState /* state */, setSelectedItems(selectedItems) /* action */),
        null
    ); // null indicates mixed for stroke width
});

test('showNoStrokeWidthIfNoStrokeColor', () => {
    let defaultState;

    const selectedItems = [mockPaperRootItem({strokeColor: null, strokeWidth: 10})];
    assert.deepStrictEqual(
        strokeWidthReducer(defaultState /* state */, setSelectedItems(selectedItems) /* action */),
        0
    );
});

test('invalidChangestrokeWidth', () => {
    const origState = {strokeWidth: 1};

    assert.strictEqual(
        strokeWidthReducer(origState /* state */, changeStrokeWidth('invalid argument') /* action */),
        origState
    );
    assert.strictEqual(strokeWidthReducer(origState /* state */, changeStrokeWidth() /* action */), origState);
});
