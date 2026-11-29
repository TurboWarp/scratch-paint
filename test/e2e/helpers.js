const {after, afterEach, before, beforeEach, describe} = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const playwright = require('playwright');

const ALL_BROWSERS = ['chromium', 'firefox', 'webkit'];

// BROWSERS=chromium,firefox to run a subset.
const BROWSERS = process.env.BROWSERS ?
    process.env.BROWSERS.split(',').map(i => i.trim()) :
    ALL_BROWSERS;

const getFreePort = () => new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
        const {port} = server.address();
        server.close(() => resolve(port));
    });
});

const waitForServer = async (url, child, timeout) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        if (child.exitCode !== null) {
            throw new Error(`webpack-dev-server exited with code ${child.exitCode}`);
        }
        try {
            const res = await fetch(url);
            if (res.ok) return;
        } catch (e) {
            // Not ready yet
        }
        await new Promise(resolve => setTimeout(resolve, 250));
    }
    throw new Error(`Timed out waiting for ${url}`);
};

/**
 * Start webpack-dev-server for the playground on a free port.
 * @returns {Promise<object>} Server with `url` and async `stop()`
 */
const startServer = async () => {
    const port = await getFreePort();
    const root = path.resolve(__dirname, '../..');
    const child = spawn(process.execPath, [
        require.resolve('webpack-dev-server/bin/webpack-dev-server.js'),
        '--host', '127.0.0.1',
        '--port', String(port)
    ], {
        cwd: root,
        stdio: ['ignore', 'ignore', 'inherit']
    });
    const url = `http://127.0.0.1:${port}/`;
    try {
        // playground.js is only served once webpack has finished the first compile.
        await waitForServer(`${url}playground.js`, child, 120000);
    } catch (e) {
        child.kill();
        throw e;
    }
    return {
        url,
        stop: () => new Promise(resolve => {
            if (child.exitCode !== null) return resolve();
            child.once('exit', () => resolve());
            child.kill();
        })
    };
};

/**
 * Define a suite that runs once per browser against the playground.
 * The callback receives a getter for the current test's state: {page, url, browserName}.
 * Every test gets a fresh browser context with the playground already loaded, and fails if the
 * page throws an uncaught error.
 * @param {string} name Suite name
 * @param {Function} fn Defines tests
 */
const describeInBrowsers = (name, fn) => {
    describe(name, () => {
        let server;
        before(async () => {
            server = await startServer();
        });
        after(async () => {
            if (server) await server.stop();
        });

        BROWSERS.forEach(browserName => {
            describe(browserName, () => {
                let browser;
                let context;
                const state = {page: null, url: null, browserName};
                let pageErrors;

                before(async () => {
                    browser = await playwright[browserName].launch();
                });
                after(async () => {
                    if (browser) await browser.close();
                });

                beforeEach(async () => {
                    pageErrors = [];
                    context = await browser.newContext({
                        acceptDownloads: true,
                        viewport: {width: 1280, height: 800}
                    });
                    state.page = await context.newPage();
                    state.page.on('pageerror', err => pageErrors.push(err));
                    state.url = server.url;
                    await state.page.goto(server.url);
                    // The tool buttons only render once paper has set up the canvas.
                    await state.page.getByRole('button', {name: 'Brush', exact: true}).waitFor();
                });
                afterEach(async () => {
                    await context.close();
                    assert.deepEqual(pageErrors.map(e => e.message), []);
                });

                fn(() => state);
            });
        });
    });
};

/**
 * Drag across the paint editor's canvas, with coordinates relative to its top left corner.
 * @param {object} page The page
 * @param {Array<[number, number]>} points Points to move through
 */
const dragOnCanvas = async (page, points) => {
    const box = await page.locator('canvas').first()
        .boundingBox();
    const [first, ...rest] = points;
    await page.mouse.move(box.x + first[0], box.y + first[1]);
    await page.mouse.down();
    for (const [x, y] of rest) {
        await page.mouse.move(box.x + x, box.y + y, {steps: 5});
    }
    await page.mouse.up();
};

/**
 * Click the playground's download button and return the downloaded file.
 * @param {object} page The page
 * @returns {Promise<object>} The downloaded file's `filename` and `data` Buffer
 */
const downloadImage = async page => {
    const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByText('Download', {exact: true}).click()
    ]);
    const stream = await download.createReadStream();
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    return {
        filename: download.suggestedFilename(),
        data: Buffer.concat(chunks)
    };
};

module.exports = {
    describeInBrowsers,
    downloadImage,
    dragOnCanvas
};
