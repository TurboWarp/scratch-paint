const canReadPixelsFromCanvas = () => {
    const canvas = document.createElement('canvas');

    // The canvas needs to be bigger than 1x1. Balance here to have something big enough that
    // we'll definitely see any farbling randomness while not being too slow.
    const SIZE = 32;
    canvas.width = SIZE;
    canvas.height = SIZE;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        // Inconclusive. Assume it works.
        return true;
    }

    const expected = ctx.createImageData(SIZE, SIZE);
    const data = expected.data;
    for (let i = 0; i < SIZE * SIZE; i++) {
        const x = i % SIZE;
        const y = Math.floor(i / SIZE);

        // The specific colors are not important; it just needs to not be one uniform color since Firefox
        // won't farble canvases if it's all one color.
        data[(i * 4) + 0] = (x * 8) & 255;
        data[(i * 4) + 1] = (y * 8) & 255;
        data[(i * 4) + 2] = ((x + y) * 37) & 255;

        // Don't use transparent pixels since that opens up posibility for alpha-premultiplication.
        // rounding changes to matter.
        data[(i * 4) + 3] = 255;
    }
    ctx.putImageData(expected, 0, 0);

    let actual;
    try {
        actual = ctx.getImageData(0, 0, SIZE, SIZE).data;
    } catch (e) {
        // getImageData() throwing means that it's blocked too.
        return false;
    }

    for (let i = 0; i < data.length; i++) {
        if (actual[i] !== data[i]) {
            return false;
        }
    }

    return true;
};

let cached = null;

/**
 * @returns {boolean} true if pixels can be read from canvas without farbling.
 */
const cachedCanReadPixelsFromCanvas = () => {
    if (cached === null) {
        cached = canReadPixelsFromCanvas();
    }
    return cached;
};

export default cachedCanReadPixelsFromCanvas;
