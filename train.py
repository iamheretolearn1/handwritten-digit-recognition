# Neural network approach explained by Claude (Anthropic)
# Implementation written by me

import random
import json
random.seed(42)
from network import forward_prop
from network import train
from network import build_network
from network import load_mnist_train
from network import weights, biases

def main():
    data = load_mnist_train()
    build_network(inputs=784, hidden=32, output=10)

    epoch = 3
    set = 60000
    check_in = 30000

    for epochs in range(epoch):
        random.shuffle(data)
        count_loss = 0
        accuracy = 0
        for i in range(set):
            hiddens, outputs, label = forward_prop(image_data = data[i])
            loss, answer, prediction = train(hiddens, outputs, label, weights, biases, image_data = data[i], learning_rate = 0.05 * (0.8 ** epochs))
            count_loss += loss
            if prediction == answer:
                accuracy += 1
            if (i + 1) % check_in == 0:
                print(f"[Epoch: {epochs+1}] ", end ="")
                print(f"[{i+1}]: ", end= "")
                print(f"{count_loss/(check_in):.4f} ", end= "")
                print(f"{accuracy}/{check_in}")
                count_loss = 0
                accuracy = 0

        with open(f"weights_epoch{epochs+1}.json", "w") as f:
            json.dump({"weights": weights, "biases": biases}, f)   
        

if __name__ == '__main__':
    main()