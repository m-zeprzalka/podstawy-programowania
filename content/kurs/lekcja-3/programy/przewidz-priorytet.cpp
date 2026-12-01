#include <iostream>
using namespace std;

int main()
{
    int punkty = 30;
    bool a = true;
    bool b = false;
    cout << (2 + 3 * 4 > 10 && punkty < 50) << endl;
    cout << (!punkty > 10) << endl;
    cout << !(punkty > 10) << endl;
    cout << (a || b && false) << endl;
    return 0;
}
