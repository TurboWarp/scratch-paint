import {describe, test} from 'node:test';
import assert from 'node:assert';
import fillColorReducer, {changeFillColor} from '../../src/reducers/fill-style';
import strokeColorReducer, {changeStrokeColor} from '../../src/reducers/stroke-style';
import {setSelectedItems} from '../../src/reducers/selected-items';
import {MIXED} from '../../src/helper/style-path';
import GradientTypes from '../../src/lib/gradient-types';
import {mockPaperRootItem} from '../helpers/paper-mocks';

for (const [colorReducer, changeColor, colorProp] of [
    [fillColorReducer, changeFillColor, 'fillColor'],
    [strokeColorReducer, changeStrokeColor, 'strokeColor']
]) {
    describe(colorProp, () => {
        test('initialState', () => {
            let defaultState;

            assert.notStrictEqual(
                typeof colorReducer(defaultState /* state */, {type: 'anything'} /* action */),
                'undefined'
            );
        });

        test('changeColor', () => {
            let defaultState;

            // 3 value hex code
            let newColor = '#fff';
            assert.deepStrictEqual(
                colorReducer(defaultState /* state */, changeColor(newColor) /* action */).primary,
                newColor
            );
            assert.deepStrictEqual(
                colorReducer({
                    primary: '#010',
                    secondary: null,
                    gradientType: GradientTypes.SOLID
                } /* state */, changeColor(newColor) /* action */).primary,
                newColor
            );

            // 6 value hex code
            newColor = '#facade';
            assert.deepStrictEqual(
                colorReducer(defaultState /* state */, changeColor(newColor) /* action */).primary,
                newColor
            );
            assert.deepStrictEqual(
                colorReducer({
                    primary: '#010',
                    secondary: null,
                    gradientType: GradientTypes.SOLID
                } /* state */, changeColor(newColor) /* action */).primary,
                newColor
            );
        });

        test('changeColorViaSelectedItems', () => {
            let defaultState;

            const color1 = 6;
            const color2 = null; // transparent
            let selectedItems = [mockPaperRootItem({[colorProp]: color1, strokeWidth: 1})];

            assert.deepStrictEqual(
                colorReducer(defaultState /* state */, setSelectedItems(selectedItems) /* action */).primary,
                color1
            );
            selectedItems = [mockPaperRootItem({[colorProp]: color2, strokeWidth: 1})];
            assert.deepStrictEqual(
                colorReducer(defaultState /* state */, setSelectedItems(selectedItems) /* action */).primary,
                color2
            );
            selectedItems = [
                mockPaperRootItem({[colorProp]: color1, strokeWidth: 1}),
                mockPaperRootItem({[colorProp]: color2, strokeWidth: 1})
            ];
            assert.deepStrictEqual(
                colorReducer(defaultState /* state */, setSelectedItems(selectedItems) /* action */).primary,
                MIXED
            );
        });

        test('invalidChangeColor', () => {
            const origState = {primary: '#fff', secondary: null, gradientType: GradientTypes.SOLID};

            assert.strictEqual(colorReducer(origState /* state */, changeColor() /* action */), origState);
            assert.strictEqual(colorReducer(origState /* state */, changeColor('#') /* action */), origState);
            assert.strictEqual(colorReducer(origState /* state */, changeColor('#1') /* action */), origState);
            assert.strictEqual(colorReducer(origState /* state */, changeColor('#12') /* action */), origState);
            // assert.strictEqual(colorReducer(origState /* state */, changeColor('#1234') /* action */), origState);
            // assert.strictEqual(colorReducer(origState /* state */, changeColor('#12345') /* action */), origState);
            // assert.strictEqual(colorReducer(origState /* state */, changeColor('#1234567') /* action */), origState);
            assert.strictEqual(
                colorReducer(origState /* state */, changeColor('invalid argument') /* action */),
                origState
            );
        });
    });
}
