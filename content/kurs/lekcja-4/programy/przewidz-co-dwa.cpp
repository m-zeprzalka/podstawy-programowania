#include <iostream>
using namespace std;

int main()
{
    int zycie = 5;
    while (zycie > 0)
    {
        cout << zycie << " ";
        zycie -= 2;   // trucizna
    }
    cout << endl;
    return 0;
}
