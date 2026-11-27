import {test} from 'node:test';
import assert from 'node:assert';
import undoReducer, {
    undoSnapshot, undo, redo, clearUndoState, MAX_STACK_SIZE
} from '../../src/reducers/undo';

test('initialState', () => {
    let defaultState;

    assert.notStrictEqual(typeof undoReducer(defaultState /* state */, {type: 'anything'} /* action */), 'undefined');
    assert.deepStrictEqual(undoReducer(defaultState /* state */, {type: 'anything'} /* action */).pointer, -1);
    assert.strictEqual(undoReducer(defaultState /* state */, {type: 'anything'} /* action */).stack.length, 0);
});

test('snapshot', () => {
    let defaultState;
    const state1 = {state: 1};
    const state2 = {state: 2};

    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([state1]) /* action */);
    assert.deepStrictEqual(reduxState.pointer, 0);
    assert.strictEqual(reduxState.stack.length, 1);
    assert.deepStrictEqual(reduxState.stack[0], state1);

    reduxState = undoReducer(reduxState /* state */, undoSnapshot([state2]) /* action */);
    assert.deepStrictEqual(reduxState.pointer, 1);
    assert.strictEqual(reduxState.stack.length, 2);
    assert.deepStrictEqual(reduxState.stack[0], state1);
    assert.deepStrictEqual(reduxState.stack[1], state2);
});

test('invalidSnapshot', () => {
    let defaultState;
    const state1 = {state: 1};

    const reduxState = undoReducer(defaultState /* state */, undoSnapshot([state1]) /* action */);
    const newReduxState = undoReducer(reduxState /* state */, undoSnapshot() /* action */); // No snapshot provided
    assert.deepStrictEqual(reduxState, newReduxState);
});

test('clearUndoState', () => {
    let defaultState;
    const state1 = {state: 1};
    const state2 = {state: 2};

    // Push 2 states then clear
    const reduxState = undoReducer(defaultState /* state */, undoSnapshot([state1]) /* action */);
    undoReducer(reduxState /* state */, undoSnapshot([state2]) /* action */);
    const newReduxState = undoReducer(reduxState /* state */, clearUndoState() /* action */);

    assert.deepStrictEqual(newReduxState.pointer, -1);
    assert.strictEqual(newReduxState.stack.length, 0);
});

test('cantUndo', () => {
    let defaultState;
    const state1 = {state: 1};

    // Undo when there's no undo stack
    let reduxState = undoReducer(defaultState /* state */, undo() /* action */);

    assert.deepStrictEqual(reduxState.pointer, -1);
    assert.strictEqual(reduxState.stack.length, 0);

    // Undo when there's only one state
    reduxState = undoReducer(reduxState /* state */, undoSnapshot([state1]) /* action */);
    reduxState = undoReducer(reduxState /* state */, undo() /* action */);

    assert.deepStrictEqual(reduxState.pointer, 0);
    assert.strictEqual(reduxState.stack.length, 1);
});

test('cantRedo', () => {
    let defaultState;
    const state1 = {state: 1};

    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([state1]) /* action */);

    // Redo when there's no redo stack
    reduxState = undoReducer(reduxState /* state */, redo() /* action */);

    assert.deepStrictEqual(reduxState.pointer, 0);
    assert.strictEqual(reduxState.stack.length, 1);
});

test('undo', () => {
    let defaultState;
    const state1 = {state: 1};
    const state2 = {state: 2};

    // Push 2 states then undo one
    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([state1]) /* action */);
    reduxState = undoReducer(reduxState /* state */, undoSnapshot([state2]) /* action */);
    reduxState = undoReducer(reduxState /* state */, undo() /* action */);

    assert.deepStrictEqual(reduxState.pointer, 0);
    assert.strictEqual(reduxState.stack.length, 2);
    assert.deepStrictEqual(reduxState.stack[0], state1);
    assert.deepStrictEqual(reduxState.stack[1], state2);
});

test('redo', () => {
    let defaultState;
    const state1 = {state: 1};
    const state2 = {state: 2};

    // Push 2 states then undo one
    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([state1]) /* action */);
    reduxState = undoReducer(reduxState /* state */, undoSnapshot([state2]) /* action */);
    let newReduxState = undoReducer(reduxState /* state */, undo() /* action */);

    // Now redo and check equality with previous state
    newReduxState = undoReducer(newReduxState /* state */, redo() /* action */);
    assert.deepStrictEqual(newReduxState.pointer, reduxState.pointer);
    assert.strictEqual(newReduxState.stack.length, reduxState.stack.length);
    assert.deepStrictEqual(newReduxState.stack[0], reduxState.stack[0]);
    assert.deepStrictEqual(reduxState.stack[1], reduxState.stack[1]);
});

test('undoSnapshotCantRedo', () => {
    let defaultState;
    const state1 = {state: 1};
    const state2 = {state: 2};
    const state3 = {state: 3};

    // Push 2 states then undo
    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([state1]) /* action */);
    reduxState = undoReducer(reduxState /* state */, undoSnapshot([state2]) /* action */);
    reduxState = undoReducer(reduxState /* state */, undo() /* action */);

    assert.deepStrictEqual(reduxState.pointer, 0);
    assert.strictEqual(reduxState.stack.length, 2);

    // Snapshot
    reduxState = undoReducer(reduxState /* state */, undoSnapshot([state3]) /* action */);
    // Redo should do nothing
    const newReduxState = undoReducer(reduxState /* state */, redo() /* action */);

    assert.deepStrictEqual(newReduxState.pointer, reduxState.pointer);
    assert.strictEqual(newReduxState.stack.length, reduxState.stack.length);
    assert.deepStrictEqual(newReduxState.stack[0], reduxState.stack[0]);
    assert.deepStrictEqual(newReduxState.stack[1], state3);
});

test('snapshotAtMaxStackSize', () => {
    let defaultState;
    const getState = function (num) {
        return {state: num};
    };
    // Push MAX_STACK_SIZE states
    let num = 1;
    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([getState(num)]) /* action */);
    for (num = 2; num <= MAX_STACK_SIZE; num++) {
        reduxState = undoReducer(reduxState /* state */, undoSnapshot([getState(num)]) /* action */);
    }

    assert.deepStrictEqual(reduxState.pointer, MAX_STACK_SIZE - 1);
    assert.strictEqual(reduxState.stack.length, MAX_STACK_SIZE);
    assert.deepStrictEqual(reduxState.stack[0].state, 1);

    // Push one more
    reduxState = undoReducer(reduxState /* state */, undoSnapshot([getState(num)]) /* action */);

    // Stack size stays the same
    assert.deepStrictEqual(reduxState.pointer, MAX_STACK_SIZE - 1);
    assert.strictEqual(reduxState.stack.length, MAX_STACK_SIZE);
    assert.deepStrictEqual(reduxState.stack[0].state, 2); // State 1 was cut off
    // Newest added state is at end
    assert.deepStrictEqual(reduxState.stack[MAX_STACK_SIZE - 1].state, MAX_STACK_SIZE + 1);
});

test('undoRedoAtMaxStackSize', () => {
    let defaultState;
    const getState = function (num) {
        return {state: num};
    };
    // Push MAX_STACK_SIZE states
    let num = 1;
    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([getState(num)]) /* action */);
    for (num = 2; num <= MAX_STACK_SIZE; num++) {
        reduxState = undoReducer(reduxState /* state */, undoSnapshot([getState(num)]) /* action */);
    }

    // Undo twice and redo
    reduxState = undoReducer(reduxState /* state */, undo() /* action */);
    reduxState = undoReducer(reduxState /* state */, undo() /* action */);
    reduxState = undoReducer(reduxState /* state */, redo() /* action */);

    assert.deepStrictEqual(reduxState.pointer, MAX_STACK_SIZE - 2);
    assert.strictEqual(reduxState.stack.length, MAX_STACK_SIZE);
    assert.deepStrictEqual(reduxState.stack[0].state, 1);
});

test('undoSnapshotAtMaxStackSize', () => {
    let defaultState;
    const getState = function (num) {
        return {state: num};
    };
    // Push MAX_STACK_SIZE states
    let num = 1;
    let reduxState = undoReducer(defaultState /* state */, undoSnapshot([getState(num)]) /* action */);
    for (num = 2; num <= MAX_STACK_SIZE; num++) {
        reduxState = undoReducer(reduxState /* state */, undoSnapshot([getState(num)]) /* action */);
    }

    // Undo twice and then take a snapshot
    reduxState = undoReducer(reduxState /* state */, undo() /* action */);
    reduxState = undoReducer(reduxState /* state */, undo() /* action */);
    reduxState = undoReducer(reduxState /* state */, undoSnapshot([getState(num)]) /* action */);

    assert.deepStrictEqual(reduxState.pointer, MAX_STACK_SIZE - 2);
    assert.strictEqual(reduxState.stack.length, MAX_STACK_SIZE - 1);
    assert.deepStrictEqual(reduxState.stack[0].state, 1);
    // Newest added state is at end
    assert.deepStrictEqual(reduxState.stack[MAX_STACK_SIZE - 2].state, MAX_STACK_SIZE + 1);
    assert.deepStrictEqual(reduxState.stack[MAX_STACK_SIZE - 3].state, MAX_STACK_SIZE - 2); // Old redo state is gone
});
