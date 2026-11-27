import {test} from 'node:test';
import assert from 'node:assert';
import clipboardReducer, {
    clearPasteOffset, incrementPasteOffset, setClipboardItems
} from '../../src/reducers/clipboard';

test('initialState', () => {
    let defaultState;

    assert.notStrictEqual(
        typeof clipboardReducer(defaultState /* state */, {type: 'anything'} /* action */).items,
        'undefined'
    );
    assert.notStrictEqual(
        typeof clipboardReducer(defaultState /* state */, {type: 'anything'} /* action */).pasteOffset,
        'undefined'
    );
});

test('setClipboardItems', () => {
    let defaultState;

    const newSelected1 = ['selected1', 'selected2'];
    const newSelected2 = ['selected1', 'selected3'];
    assert.deepStrictEqual(
        clipboardReducer(defaultState /* state */, setClipboardItems(newSelected1) /* action */).items,
        newSelected1
    );
    assert.deepStrictEqual(
        clipboardReducer(defaultState /* state */, setClipboardItems(newSelected1) /* action */).pasteOffset,
        1
    );
    assert.deepStrictEqual(
        clipboardReducer(newSelected1, setClipboardItems(newSelected2) /* action */).items,
        newSelected2
    );
    assert.deepStrictEqual(
        clipboardReducer(defaultState /* state */, setClipboardItems(newSelected1) /* action */).pasteOffset,
        1
    );
});

test('incrementPasteOffset', () => {
    const origState = {
        items: ['selected1', 'selected2'],
        pasteOffset: 1
    };

    assert.deepStrictEqual(clipboardReducer(origState /* state */, incrementPasteOffset() /* action */).pasteOffset, 2);
    assert.deepStrictEqual(clipboardReducer(origState, incrementPasteOffset() /* action */).items, origState.items);
});

test('clearPasteOffset', () => {
    const origState = {
        items: ['selected1', 'selected2'],
        pasteOffset: 1
    };

    assert.deepStrictEqual(clipboardReducer(origState /* state */, clearPasteOffset() /* action */).pasteOffset, 0);
    assert.deepStrictEqual(clipboardReducer(origState, clearPasteOffset() /* action */).items, origState.items);
});

test('invalidSetClipboardItems', () => {
    const origState = {
        items: ['selected1', 'selected2'],
        pasteOffset: 1
    };
    const nothingSelected = [];

    assert.strictEqual(clipboardReducer(origState /* state */, setClipboardItems() /* action */), origState);
    assert.strictEqual(
        clipboardReducer(origState /* state */, setClipboardItems('notAnArray') /* action */),
        origState
    );
    assert.strictEqual(
        clipboardReducer(origState /* state */, setClipboardItems(nothingSelected) /* action */),
        origState
    );
});
