#include <iostream>
using namespace std;

int f(int x)
{
    return x * 2 + 1;
}

int main()
{
    cout << f(3) << " " << f(f(1)) << endl;
    return 0;
}
