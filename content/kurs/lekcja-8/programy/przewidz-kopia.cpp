#include <iostream>
using namespace std;

void podwoj(int x)
{
    x = x * 2;
    cout << x << " ";
}

int main()
{
    int a = 5;
    podwoj(a);
    cout << a << endl;
    return 0;
}
