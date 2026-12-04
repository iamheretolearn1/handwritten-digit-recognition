import csv


def main():
    data = load_mnist_data()
    #print_minist_data(data)
    data = modify_mnist_data(data)

    

    print(data[0])
    print((data[0][1]))


def load_mnist_data():
    with open('data/mnist_train.csv', 'r') as file:
        data = list(csv.reader(file, delimiter=','))
    return data

def modify_mnist_data(data):
    list_data = []
    for i in range(0, len(data)):
        temp = []
        for j in range(0, len(data[i])):
            if j != 0:
                data[i][j] = float(data[i][j])/255
            temp.append(data[i][j])
        list_data.append(temp)
    return list_data


def print_minist_data(data, limit=5, row=28):
    for i in range(min(limit, len(data))):
        k = 0
        for j in range(1, len(data[i])):
            if int(data[i][j]) < 128:
                print('#', end="")
            else:
                print('.', end="")
            k += 1
            if k == row:
                print("\n", end='')
                k = 0
        print(data[i][0], end='\n\n')

            



    
    

if __name__ == '__main__':
    main()