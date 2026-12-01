#include <iostream>
using namespace std;

int f(int a)
{
    static int n = 0;
    n += a;
    return n;
}

int main()
{
    int x = 1;
    cout << f(x) << " ";
    cout << f(x + 1) << " ";
    cout << x << endl;
    return 0;
}
