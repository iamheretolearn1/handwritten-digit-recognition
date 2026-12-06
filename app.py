# Fixes to /predict suggested by Claude
from flask import Flask, render_template, request, jsonify
from network import load_weights, forward_prop

app = Flask(__name__)
load_weights("weights.json")

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/predict", methods=["GET", "POST"])
def predict():
    if request.method == "POST":
        drawing = request.get_json()["drawing"]
        if len(drawing) == 784:
            drawing.insert(0,0)
            hiddens, outputs, answer = forward_prop(drawing) 
    return jsonify({"prediction": outputs.index(max(outputs)), "probabilities": outputs, "hiddens": hiddens})
    


if __name__ == "__main__":
    app.run(debug=True)

    