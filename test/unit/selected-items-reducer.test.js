import {test} from 'node:test';
import assert from 'node:assert';
import selectedItemsReducer, {
    setSelectedItems, clearSelectedItems
} from '../../src/reducers/selected-items';

test('initialState', () => {
    let defaultState;

    assert.notStrictEqual(
        typeof selectedItemsReducer(defaultState /* state */, {type: 'anything'} /* action */),
        'undefined'
    );
});

test('setSelectedItems', () => {
    let defaultState;

    const newSelected1 = ['selected1', 'selected2'];
    const newSelected2 = ['selected1', 'selected3'];
    const unselected = [];
    assert.deepStrictEqual(
        selectedItemsReducer(defaultState /* state */, setSelectedItems(newSelected1) /* action */),
        newSelected1
    );
    assert.deepStrictEqual(
        selectedItemsReducer(newSelected1, setSelectedItems(newSelected2) /* action */),
        newSelected2
    );
    assert.deepStrictEqual(selectedItemsReducer(newSelected1, setSelectedItems(unselected) /* action */), unselected);
    assert.deepStrictEqual(selectedItemsReducer(defaultState, setSelectedItems(unselected) /* action */), unselected);
});

test('clearSelectedItems', () => {
    let defaultState;

    const selectedState = ['selected1', 'selected2'];
    const unselectedState = [];
    assert.strictEqual(selectedItemsReducer(defaultState /* state */, clearSelectedItems() /* action */).length, 0);
    assert.strictEqual(selectedItemsReducer(selectedState /* state */, clearSelectedItems() /* action */).length, 0);
    assert.strictEqual(selectedItemsReducer(unselectedState /* state */, clearSelectedItems() /* action */).length, 0);
});

test('invalidsetSelectedItems', () => {
    const origState = ['selected1', 'selected2'];

    assert.strictEqual(selectedItemsReducer(origState /* state */, setSelectedItems() /* action */), origState);
    assert.strictEqual(
        selectedItemsReducer(origState /* state */, setSelectedItems('notAnArray') /* action */),
        origState
    );
});
