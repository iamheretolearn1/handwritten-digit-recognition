# Handwritten Digit Recognition - Simple Neural Network 
## Video Demo: https://youtu.be/RGSJSGeDMB0

## What it is
I created a webpage where users can write single digits in their handwriting, and a neural network that I have created and trained will attempt to recognise what they have written. The webpage displays relevant results such as the network's outputted probabilities for each digit. The webpage also provides a glimpse into the underlying structure of the neural network. 

## How it works
The webpage provides a 280px by 280px canvas for the user to draw their digits in black and white. Afterwards, the webpage rescales and centres their drawing into 28px by 28px, before importing the brightness values of the 784 pixels via fetch to POST them to /predict on Flask to input as data into the network. The neural network completes forward propagation (process of inputting the data through the entire network) and returns its probabilities for every digit. That data is then fetched by script.js and displayed on the webpage through HTML elements that I have designed using CSS.

The neural network was trained using the MNIST datasets, which contains 60,000 training images and 10,000 testing images. These images are 28px by 28px and in black and white. Training includes forward propagation of each image into the network before performing backpropagation, then gradient descent to calibrate the network. More information regarding the neural network and its training will be written below. 

## The neural network
A neural network is loosely inspired by the neurons in a human brain. It consists of multiple layers of nodes, where each layer is connected to another by weights. Each node stores a number (usually from 0 to 1) and each weight is a multiplier (either positive or negative) that multiplies the incoming node's number before it arrives at another node. They are analogous to the neurons and synapses in our brains. It uses both forward propagation and backwards propagation to learn patterns. 

In my neural network, there are 784 input nodes (28*28), 32 hidden layer nodes and 10 output layer nodes, one for each possible digit. During forward propagation, numbers flow from layer to layer, starting from the inputs to the outputs. These numbers are subjected to the multiplying by weights, addition or subtraction of the biases in the nodes as well as activation functions.

The 32 hidden layer nodes sum up the incoming numbers from the inputs, before each node adding on a bias value, and finally computing the sigmoid of the summation. The resulting value is then passed on to the output layers, subjected to more weights, biases and functions. At the output layer, the resulting summation undergoes a softmax function to provide a number between (0 to 1), where the summation of all the outputs would equal to 1, effectively producing the probabilities.

The decision to use a softmax is deliberate as it would be paired with a cross-entropy loss function which helps to simplify the math for the upcoming backpropagation process. These 2 are a very commonly used pair of functions in neural networks for this reason.

After forward propagation, a loss value is calculated using the aforementioned cross-entropy loss function and backpropagation begins. Backpropagation is the process of finding the partial derivative of the loss function with respect to each weight / bias. Thanks to Google and Claude, I found that the softmax and the cross-entropy loss function helps to simplify the partial derivatives to easily computable numbers. Exact computation can be seen in network.py. Gradient descent is then applied and uses these derivatives to update the weights and biases incrementally to calibrate the network's ability to detect digits. A learning rate (I used 0.05) is also implemented to help control how much to tweak the weights and biases, to balance a good mix of speed and accuracy. (Too low and the program takes a long time to learn, while a high learning rate can hurt accuracy as it overshoots precise calibration)

I ran epochs (one complete pass through the entire training dataset) before testing it against the testing dataset, which contain images the network has never seen before. I ran the epochs 3 times before stopping, as the returns were diminishing and beginning to plateau. The final webpage uses the 96.24% version of the network. Results of my training and testing are below:

| Epoch | Test accuracy |
|---|---|
| 1 | 94.94% |
| 2 | 96.18% |
| 3 | 96.24% |

## Files
- `network.py` 
Contains the functions that builds, forward and back propagates the network. It also contains the code to test the network against the testing data set. It is connected to the webpage.
- `data.py` 
Contains function that helps to load MNIST datasets into the computer's memory and return it to other functions
- `train.py` 
Contains the function to train the network using the training dataset with multiple epochs and outputs the calibrated weights and biases in a json file
- `app.py` 
Uses Flask to route the webpage. It routes '/' to the index.html and routes '/predict' using POST to input the data into the network before returning the outputs to script.js
- `templates/index.html` 
HTML file that contains the structure of the webpage, such as the header, canvas, probability chart, labels, neural network diagram and layers and lastly the footer
- `static/script.js` 
JavaScript file that helps to generate the probability chart, the text on the labels as well as the neural network diagram and the resulting numbers in the hidden and output layers. Most importantly, it handles the drawing on the canvas, preprocessing the pixels through scaling before sending them to the network
- `static/style.css` 
CSS file to style the webpage, and align them 
- `weights.json` 
JSON file containing weights and biases after 3 epochs of training / identical to weights_epoch3.json. It is loaded by app.py when the Flask server starts

## Design choices
I chose to code the entire network in pure Python, without the help of libraries such as NumPy and TensorFlow. This was done because I wanted a fully hands-on experience for my final project, as well as a mini challenge. I wanted to master the basics of machine learning as well. 

As for the structure of the neural network, Claude (Anthropic) was the one who recommended 32 hidden nodes. Other choices such as cross entropy loss function and softmax have been explained in the above sections.

For the website, I wanted to keep it simplistic while incorporating some ideas that I had. I used ASCII art for my header and footer, while following a really simple blue and gray colour scheme for the rest of my website. As for the font and most of the elements, I wanted to create a retro-style website due to the nature of the network taking in pixel data as it inputs.

## Challenges and what I learned
Firstly, I struggled to create the forward and backpropagation functions due to their algorithmic and mathematical complexities. I managed to work out the mathematics on a piece of paper and with some help from Google and Claude before implementing them by hand. The experience made me learn about the basic math behind machine learning systems.

Secondly, I struggled to create the webpage such as drawing input. I used both Google and Claude references to point me in the right direction to produce the required functioning elements for my website to function. I learnt about the new possibilities with HTML and JavaScript. 

Thirdly, there were issues in the first prototype of the webpage as the network would provide poor results to handwritten digits. Claude managed to help me identify the issue was that the MNIST data was centered based on the images centre of mass, rather than the digit's actual midpoint. This was something I most likely would have never found myself as it was my first time working with foreign data sets. As tagged in script.js, I adapted its code to centre the images like MNIST. The code helps to firstly crop the drawing, before scaling it to 20px by 20px and finally redrawing it in 28px by 28px. This greatly boosted the network's results after.
## How to run it

### Set up a virtual environment and install dependencies

**Windows**

    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt

**Linux / macOS**

    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt

### Run the website
    python app.py

Then open http://127.0.0.1:5000 in your browser, draw a digit on the canvas,
and the network's prediction and probability bars will update. 

## Limitations and future work
There are many limitations in this project.
Firstly, the data is trained on only MNIST data, which predominantly shows images of one digit that are quite well-drawn, aligned, straight and centered. This makes the network susceptible to many wrong predictions when the digits are poorly written / drawn, or rotated and stretched. Drawing multi-digit numbers also causes the network to give bad predictions as it was trained on only identifying one digit. In the future, this can be minimised by using better datasets, or including preprocessing of the existing data set to modify images (such as rotation or stretching), to train a more robust network.

Secondly, the structure of the network is limiting. It only contains 32 hidden nodes, and a larger network may be able to better process these images. Doing some research, a better approach using convolutional neural networks rather than the standard one that I am using can yield much better result. Future work can focus on incorporating these convolutional aspects, which are essentially using filters to preprocess the pixels on the images, allowing the network to detect patterns and shapes better. 

## AI use
 In this project, I used Claude (Anthropic) to guide me whenever I was stuck. Claude helped to explain concepts or the underlying mathematics, and guided me in the right direction. Claude also helped to debug my code whenever I was unable to find it. Certain parts of the code are also AI-assisted. Each instance has been tagged in their respective files or declared by me in this README. The rest of the code and design was implemented by me.

 Help from Claude:
 - `script.js` Drawing / Canvas processing script guided by Claude 

 - `train.py / network.py` Neural network approach explained by Claude 

 - `app.py` Fixes to /predict suggested by Claude
