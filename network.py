# Neural network approach explained by Claude (Anthropic);
# Implementation written by me

import math
import csv
import random
import json
weights = [] 
biases = []
random.seed(42)
from data import load_mnist_data
from data import modify_mnist_data


def main():
    # TRAINING TEST
    # data = load_mnist_train()
    # build_network(inputs=784, hidden=32, output=10)
    # hiddens, outputs, label = forward_prop(image_data = data[0])
    # loss, answer, prediction = train(hiddens, outputs, label, weights, biases, image_data = data[0], learning_rate = 0.05)



    # TESTING WEIGHTS
    build_network(inputs=784, hidden=32, output=10)
    load_weights("weights_epoch3.json")
    with open('data/mnist_test.csv', 'r') as file:
            data = list(csv.reader(file, delimiter=','))
    list_data = []
    for i in range(0, len(data)):
        temp = []
        for j in range(0, len(data[i])):
            if j != 0:
                data[i][j] = float(data[i][j])/255
            temp.append(data[i][j])
        list_data.append(temp)
    data = list_data
    correct = 0
    random.shuffle(data)
    for i in range(5000):
        hiddens, outputs, label = forward_prop(image_data = data[i])
        if outputs.index(max(outputs)) == label:
            correct += 1
    print(f"{correct/5000:.2%}")

def build_network(inputs=784, hidden=32, output=10):
    weights.clear()
    biases.clear()
    layer  = 0
    if layer == 0:
        frame0 = []
        biases_frame =[]
        for i in range(0, hidden):
            frame1 = []
            for j in range(0, inputs):
                frame2 = []
                frame2.append(random.uniform(-0.1, 0.1))
                frame1.append(frame2)
            frame0.append(frame1)
            biases_frame.append(random.uniform(-0.1, 0.1))
        biases.append(biases_frame)
        weights.append(frame0)
        layer += 1
    if layer == 1:
        frame0 = []
        biases_frame =[]
        for i in range(0, output):
            frame1 = []
            for j in range(0, hidden):
                frame2 = []
                frame2.append(random.uniform(-0.1, 0.1))
                frame1.append(frame2)
            frame0.append(frame1)
            biases_frame.append(random.uniform(-0.1, 0.1))
        biases.append(biases_frame)
        weights.append(frame0)

def forward_prop(image_data):
    hidden_data = []
    output_data = []
    input_data = image_data
    #input_data[1] is the first; input[0] is the answer
    for i in range(len(weights[0])):
        total = biases[0][i]
        for j in range(len(weights[0][i])):
            total += (weights[0][i][j][0]) * (input_data[j+1])
        hidden_data.append(sigmoid(total))

    for i in range(len(weights[1])):
        total = biases[1][i]
        for j in range(len(weights[1][i])):
            total += (weights[1][i][j][0]) * (hidden_data[j])
        output_data.append(total)

    return hidden_data, softmax(output_data), float(input_data[0])

def train(hidden, output, answer, weights, biases, image_data, learning_rate):
    output_error = []
    hidden_error = []
    for i in range(len(output)):
            if i == (answer):
                output_error.append(output[i] - 1)
            else:
                output_error.append(output[i] - 0)
    for i in range(len(hidden)):
        blame = 0
        for j in range(len(output_error)):
            blame += output_error[j] * weights[1][j][i][0]
        hidden_error.append(blame * hidden[i] * (1-hidden[i]))

    new_weights = weights
    new_biases = biases
    for i in range(len(new_weights[1])):
        for j in range(len(new_weights[1][i])):
            new_weights[1][i][j][0] = new_weights[1][i][j][0] - (output_error[i] * hidden[j] * learning_rate)
        new_biases[1][i] = new_biases[1][i] - (output_error[i] * learning_rate)

    for i in range(len(new_weights[0])):
            for j in range(len(new_weights[0][i])):
                new_weights[0][i][j][0] = new_weights[0][i][j][0] - (hidden_error[i] * image_data[j+1] * learning_rate)
            new_biases[0][i] = new_biases[0][i] - (hidden_error[i] * learning_rate)
    prediction = output.index(max(output))
    return -math.log(output[int(answer)] + 1e-12), int(answer), (prediction)          

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    else:
        e = math.exp(z)
        return e / (1 + e)

def softmax(output):
    largest = max(output)
    for i in range(len(output)):
        output[i] = math.exp(output[i] - largest)
    total = sum(output)
    for i in range(len(output)):
        output[i] = output[i]/total
    return output
         
def load_mnist_train():
    temp = load_mnist_data()
    temp = modify_mnist_data(temp)
    return temp

def load_weights(file_path):
    with open(file_path) as f:
        saved = json.load(f)
    weights.clear()
    weights.extend(saved["weights"])
    biases.clear()
    biases.extend(saved["biases"])

if __name__ == '__main__':
    main()