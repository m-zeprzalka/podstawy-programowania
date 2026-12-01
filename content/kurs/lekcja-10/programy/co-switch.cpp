#include <iostream>
using namespace std;

int main()
{
    int wybor = 2;
    switch (wybor)
    {
        case 1:
            cout << "A";
        case 2:
            cout << "B";
        case 3:
            cout << "C";
            break;
        default:
            cout << "D";
    }
    cout << endl;
    return 0;
}
