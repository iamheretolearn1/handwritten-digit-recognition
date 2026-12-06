// Drawing script guided heavily by Claude
data = {
  "prediction": 0,
  "probabilities": [
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0
  ],
  "hiddens": [
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0
  ]
}


window.addEventListener("load", () => {
    const small = document.getElementById("small");
    const smallCtx = small.getContext("2d");
    smallCtx.fillStyle = "black";
    smallCtx.fillRect(0, 0, 28, 28);
    document.getElementById("result").textContent =
        `Computer: No Drawing Detected`;
generate_network(data.hiddens, data.probabilities);
});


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


canvas.addEventListener("pointerup", () => { drawing = false; 
    run_predict()
});


canvas.addEventListener("pointerleave", () => { drawing = false; 
    run_predict()
});


async function run_predict() {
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
        `Computer: I think it's a ${result.prediction} (${confidence}% sure).`;

    for (let i = 0; i < result.probabilities.length; i++) {
        const prob = document.getElementById(`prob${i}`);
        prob.style.width = `${((result.probabilities[i] * 98).toFixed(3))}%`
        prob.style.backgroundColor = color_picker(1-(result.probabilities[i]).toFixed(3));
    }

    generate_network(result.hiddens, result.probabilities, result.prediction);
}


function generate_network(hiddens, outputs, predictions) {
    const number = document.querySelectorAll(".node").length;
    for (let i = 0; i < number; i++) {
        const node1 = document.querySelector(".node");
        node1.remove();
    }

    for (let i = 0; i < hiddens.length; i++) {
        const newNode = document.createElement("div");
        newNode.textContent = `<h${i+1}>: ${hiddens[i].toFixed(5)}`;
        newNode.classList.add("node");
        newNode.id = `hidden${i}`;
        newNode.style.background = color_picker(1-hiddens[i].toFixed(3));
        newNode.style.width = "fit-content";
        newNode.style.padding = "5px";
        newNode.style.margin = "2.5px";
        newNode.style.fontFamily = "Silkscreen";
        newNode.style.color = "black";
        const hidden = document.querySelector(".network-hidden");
        hidden.append(newNode);

    }

    for (let i = 0; i < outputs.length; i++) {
        const newNode = document.createElement("div");
        newNode.textContent = `<${i}>: ${outputs[i].toFixed(5)}`;
        newNode.classList.add("node");
        newNode.id = `output${i}`;
        newNode.style.background = color_picker(1-outputs[i].toFixed(3));
        newNode.style.width = "fit-content";
        newNode.style.padding = "17.64px";
        newNode.style.margin = "8.82px";
        newNode.style.fontFamily = "Silkscreen";
        newNode.style.color = "black";
        if (i == predictions) {
            newNode.classList.add("selected");
        }
        const hidden = document.querySelector(".network-output");
        hidden.append(newNode);
    }

    for (let i = 0; i < outputs.length; i++) {
        const newNode = document.createElement("div");
        newNode.textContent = `${(outputs[i]*100).toFixed(2)}%`;
        newNode.classList.add("node");
        newNode.id = `output${i}`;
        newNode.style.background = color_picker(0.9);
        newNode.style.width = "fit-content";
        newNode.style.fontFamily = "Silkscreen";
        newNode.style.margin = "1.2px";
        newNode.style.padding = "2px 2px";
        newNode.style.border = "1px";
        newNode.style.fontSize = "17px";
        newNode.style.borderRadius = "2px";
        if (i == predictions) {
            newNode.style.color = "rgb(41, 99, 206)";
        }
        else {
            newNode.style.color = "dimgray";
        }
        const hidden = document.querySelector(".prediction-label");
        hidden.append(newNode);
    }

    for (let i = 0; i < outputs.length; i++) {
        const newNode = document.createElement("div");
        newNode.textContent = `${i}`;
        newNode.classList.add("node");
        newNode.id = `number${i}`;
        newNode.style.background = color_picker(0.9);
        newNode.style.margin = "1.2px";
        newNode.style.width = "fit-content";
        newNode.style.fontFamily = "Silkscreen";
        newNode.style.padding = "2px 15px";
        newNode.style.minWidth = "12.743px";
        newNode.style.border = "1px";
        newNode.style.fontSize = "17px";
        newNode.style.borderRadius = "2px";
        newNode.style.textAlign = "center"
         if (i == predictions) {
            newNode.style.color = "rgb(41, 99, 206)";
        }
        else {
            newNode.style.color = "dimgray";
        }
        const hidden = document.querySelector(".prediction-number");
        hidden.append(newNode);
    }
}

document.getElementById("clear").addEventListener("click", () => {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const small = document.getElementById("small");
    const smallCtx = small.getContext("2d");
    smallCtx.fillStyle = "black";
    smallCtx.fillRect(0, 0, 28, 28);
    for (let i = 0; i < 10; i++) {
        const prob = document.getElementById(`prob${i}`);
        prob.style.width = `0%` 
        prob.style.backgroundColor = color_picker(0);
    }
    document.getElementById("result").textContent =
        `Computer: No Drawing Detected`;

    
    const number = document.querySelectorAll(".node").length;
    nodelist = document.querySelectorAll(".node");
    for (let i = 0; i < number; i++) {
        const node1 = nodelist[i];    
        node1.remove();
    }
    generate_network(data.hiddens, data.probabilities);
});

function color_picker(pct) {
    return `hsl(0, 0%, ${30 + (pct)*70}%)`;
}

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



// CSS SCRIPT 