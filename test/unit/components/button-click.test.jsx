import {describe, test, mock} from 'node:test';
import assert from 'node:assert';
import React from 'react';
import {shallow} from 'enzyme';
import Button from '../../../src/components/button/button.jsx';

describe('Button', () => {
    test('triggers callback when clicked', () => {
        const onClick = mock.fn();
        const componentShallowWrapper = shallow(
            <Button onClick={onClick}>
                {'Button'}
            </Button>
        );
        componentShallowWrapper.simulate('click');
        assert.strictEqual(onClick.mock.callCount(), 1);
    });
});
