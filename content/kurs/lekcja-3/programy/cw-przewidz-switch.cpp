#include <iostream>
using namespace std;

int main()
{
    int poziom = 2;
    switch (poziom)
    {
        case 1:
            cout << "Kij ";
        case 2:
            cout << "Miecz ";
        case 3:
            cout << "Topór ";
            break;
        default:
            cout << "Nic ";
    }
    cout << endl;
    return 0;
}
