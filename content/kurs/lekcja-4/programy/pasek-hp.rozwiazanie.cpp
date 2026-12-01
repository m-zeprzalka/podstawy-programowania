#include <iostream>
using namespace std;

int main()
{
    int zycie;
    cout << "Życie (0-10): ";
    cin >> zycie;

    cout << "[";
    for (int i = 0; i < zycie; i++)
    {
        cout << "#";
    }
    for (int i = zycie; i < 10; i++)
    {
        cout << "-";
    }
    cout << "]" << endl;
    return 0;
}
