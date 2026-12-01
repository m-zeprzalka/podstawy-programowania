#include <iostream>
using namespace std;

int main()
{
    int x = 6;
    cout << (x > 2 && x < 6) << endl;
    cout << (x < 2 || x >= 6) << endl;
    cout << !(x == 6) << endl;
    cout << (x != 6 || x % 2 == 0) << endl;
    return 0;
}
