import json
import urllib.request
from network import load_mnist_train

def main():
    data = load_mnist_train()
    for drawing in data[:100]:
        answer = drawing[0]
        image_data = drawing[1:]
        result = ask_server(image_data)
        if int(answer) != int(result["prediction"]):
            print("label:", answer, "prediction:", result["prediction"])




def ask_server(pixels):
    body = json.dumps({"drawing": pixels}).encode()
    req = urllib.request.Request(
        "http://127.0.0.1:5000/predict",
        data=body,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req) as response:
        return json.loads(response.read())\


if __name__ == '__main__':
    main()