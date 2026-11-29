const {it} = require('node:test');
const assert = require('node:assert/strict');
const {describeInBrowsers, downloadImage, dragOnCanvas} = require('./helpers');

const countShapes = svg => (svg.match(/<(path|rect|ellipse|circle|polyline|polygon)\b/g) || []).length;

const isDisabled = async locator => (await locator.getAttribute('disabled')) !== null;

describeInBrowsers('paint editor', getState => {
    it('loads without canvas readback warning', async () => {
        const {page} = getState();
        assert.equal(await page.getByRole('alert').count(), 0);
        assert.equal(await page.getByRole('button', {name: 'Convert to Bitmap'}).isVisible(), true);
        assert.equal(await isDisabled(page.getByRole('button', {name: 'Undo'})), true);
    });

    it('draws a rectangle and exports it as SVG', async () => {
        const {page} = getState();
        const before = await downloadImage(page);
        assert.equal(before.filename, 'meow.svg');
        const shapesBefore = countShapes(before.data.toString());

        await page.getByRole('button', {name: 'Rectangle', exact: true}).click();
        await dragOnCanvas(page, [[100, 100], [200, 180]]);

        const after = await downloadImage(page);
        assert.equal(after.filename, 'meow.svg');
        assert.equal(countShapes(after.data.toString()), shapesBefore + 1);
    });

    it('undoes and redoes', async () => {
        const {page} = getState();
        const undo = page.getByRole('button', {name: 'Undo'});
        const redo = page.getByRole('button', {name: 'Redo'});
        const original = (await downloadImage(page)).data.toString();

        await page.getByRole('button', {name: 'Brush', exact: true}).click();
        await dragOnCanvas(page, [[100, 100], [150, 150], [200, 100]]);
        const drawn = (await downloadImage(page)).data.toString();
        assert.notEqual(drawn, original);
        assert.equal(await isDisabled(undo), false);

        await undo.click();
        assert.equal(await isDisabled(redo), false);
        assert.equal(countShapes((await downloadImage(page)).data.toString()), countShapes(original));

        await redo.click();
        assert.equal(countShapes((await downloadImage(page)).data.toString()), countShapes(drawn));
    });

    it('converts to bitmap and exports PNG', async () => {
        const {page} = getState();
        await page.getByRole('button', {name: 'Convert to Bitmap'}).click();
        await page.getByRole('button', {name: 'Convert to Vector'}).waitFor();

        await page.getByRole('button', {name: 'Brush', exact: true}).click();
        await dragOnCanvas(page, [[100, 100], [150, 150], [200, 100]]);

        const {filename, data} = await downloadImage(page);
        assert.equal(filename, 'meow.png');
        assert.deepEqual([...data.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    });

    it('renames the costume', async () => {
        const {page} = getState();
        const input = page.getByRole('textbox').first();
        await input.fill('renamed');
        await input.press('Enter');
        assert.equal((await downloadImage(page)).filename, 'renamed.svg');
    });
});
