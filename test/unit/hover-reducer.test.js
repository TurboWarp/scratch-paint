import {test} from 'node:test';
import assert from 'node:assert';
import reducer, {clearHoveredItem, setHoveredItem} from '../../src/reducers/hover';

test('initialState', () => {
    let defaultState;
    assert.strictEqual(reducer(defaultState /* state */, {type: 'anything'} /* action */), null);
});

test('setHoveredItem', () => {
    let defaultState;
    const item1 = 1;
    const item2 = 2;
    assert.strictEqual(reducer(defaultState /* state */, setHoveredItem(item1) /* action */), item1);
    assert.strictEqual(reducer(item1 /* state */, setHoveredItem(item2) /* action */), item2);
});

test('clearHoveredItem', () => {
    let defaultState;
    const item = 1;
    assert.strictEqual(reducer(defaultState /* state */, clearHoveredItem() /* action */), null);
    assert.strictEqual(reducer(item /* state */, clearHoveredItem() /* action */), null);
});

test('invalidSetHoveredItem', () => {
    let defaultState;
    const item = 1;
    const nonItem = {random: 'object'};
    let undef;
    assert.strictEqual(reducer(defaultState /* state */, setHoveredItem(nonItem) /* action */), null);
    assert.strictEqual(reducer(item /* state */, setHoveredItem(nonItem) /* action */), item);
    assert.strictEqual(reducer(item /* state */, setHoveredItem(undef) /* action */), item);
});
