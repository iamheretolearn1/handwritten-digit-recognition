// Drawing setup adapted from Claude

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

ctx.fillStyle = "black";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.strokeStyle = "white";
ctx.lineWidth = 20;
ctx.lineCap = "round";
ctx.lineJoin = "round";

let drawing = false;
let lastX = 0;
let lastY = 0;

canvas.addEventListener("pointerdown", (event) => {
    drawing = true;
    lastX = event.offsetX;
    lastY = event.offsetY;
});


canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(event.offsetX, event.offsetY);
    ctx.stroke();
    lastX = event.offsetX;
    lastY = event.offsetY;
});


canvas.addEventListener("pointerup", () => { drawing = false; });
canvas.addEventListener("pointerleave", () => { drawing = false; });


document.getElementById("clear").addEventListener("click", () => {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
});


const small = document.getElementById("small");
const smallCtx = small.getContext("2d");

function getPixels() {
    const W = canvas.width, H = canvas.height;
    const big = ctx.getImageData(0, 0, W, H).data;

    let minX = W, minY = H, maxX = -1, maxY = -1;
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            if (big[(y * W + x) * 4] > 0) {       
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX < 0) return null;                    

    const boxW = maxX - minX + 1;
    const boxH = maxY - minY + 1;
    const scale = 20 / Math.max(boxW, boxH);
    const newW = boxW * scale;
    const newH = boxH * scale;

    const offX = (28 - newW) / 2;
    const offY = (28 - newH) / 2;

    smallCtx.fillStyle = "black";
    smallCtx.fillRect(0, 0, 28, 28);
    smallCtx.drawImage(canvas, minX, minY, boxW, boxH, offX, offY, newW, newH);

    const data = smallCtx.getImageData(0, 0, 28, 28).data;
    const pixels = [];
    for (let i = 0; i < 784; i++) {
        pixels.push(data[i * 4] / 255);
    }

    let total = 0, sumX = 0, sumY = 0;
    for (let i = 0; i < 784; i++) {
        const v = pixels[i];
        total += v;
        sumX += (i % 28) * v;
        sumY += Math.floor(i / 28) * v;
    }
    const shiftX = Math.round(14 - sumX / total);
    const shiftY = Math.round(14 - sumY / total);

    const shifted = new Array(784).fill(0);
    for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
            const nx = x + shiftX, ny = y + shiftY;
            if (nx >= 0 && nx < 28 && ny >= 0 && ny < 28) {
                shifted[ny * 28 + nx] = pixels[y * 28 + x];
            }
        }
    }
    return shifted;
}



document.getElementById("predict").addEventListener("click", async () => {
    const pixels = getPixels();

    const response = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drawing: pixels }),
    });

    const result = await response.json();

    if (!response.ok) {
        document.getElementById("result").textContent = "Error: " + result.error;
        return;
    }

    const confidence = (result.probabilities[result.prediction] * 100).toFixed(1);
    document.getElementById("result").textContent =
        `I think it's a ${result.prediction} (${confidence}% sure). Here are my probabilities: ${result.probabilities}`;
});