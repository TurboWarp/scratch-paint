// Loaded via `node --require` before every test file.

const {JSDOM} = require('jsdom');
const Enzyme = require('enzyme');
const Adapter = require('enzyme-adapter-react-16');

require('@babel/register').default({
    extensions: ['.js', '.jsx'],
    plugins: ['@babel/plugin-transform-modules-commonjs']
});

// Stub out non-JS imports that webpack would normally handle.
const stubExtension = (extensions, value) => {
    for (const extension of extensions) {
        require.extensions[extension] = module => {
            module.exports = value;
        };
    }
};
stubExtension(['.css', '.less'], {});
stubExtension([
    '.jpg', '.jpeg', '.png', '.gif', '.eot', '.otf', '.webp', '.svg', '.ttf', '.woff', '.woff2',
    '.mp4', '.webm', '.wav', '.mp3', '.m4a', '.aac', '.oga'
], 'test-file-stub');

// paper.js needs a DOM with a working 2D canvas context just to load. paper uses the global
// `self` if it exists, so give it a jsdom window without polluting other globals.
const {window} = new JSDOM('<!DOCTYPE html>');
window.HTMLCanvasElement.prototype.getContext = function () {
    if (!this._testContext) {
        const noop = () => {};
        this._testContext = {
            canvas: this,
            save: noop,
            restore: noop,
            clearRect: noop,
            fillRect: noop,
            getImageData: (x, y, w, h) => ({data: new Uint8ClampedArray(w * h * 4)})
        };
    }
    return this._testContext;
};
global.self = window;

Enzyme.configure({adapter: new Adapter()});
