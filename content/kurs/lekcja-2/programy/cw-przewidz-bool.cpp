#include <iostream>
using namespace std;

int main()
{
    bool zyje = 0;
    bool maMiecz = -1;
    char znak = 'G';
    cout << zyje << maMiecz << znak << endl;
    cout << (zyje || maMiecz) << endl;
    cout << sizeof(znak) << " " << sizeof(zyje) << endl;
    return 0;
}
