#include <iostream>
using namespace std;

int main()
{
    int zycie = 45;
    if (zycie > 70)
    {
        cout << "A";
    }
    else if (zycie > 40)
    {
        cout << "B";
    }
    else if (zycie > 20)
    {
        cout << "C";
    }
    else
    {
        cout << "D";
    }

    if (zycie > 20)
    {
        cout << "E";
    }
    cout << endl;
    return 0;
}
