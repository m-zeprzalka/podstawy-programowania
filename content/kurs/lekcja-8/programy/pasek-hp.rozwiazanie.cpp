#include <iostream>
using namespace std;

void pokazPasekHP(int hp, int maks)
{
    cout << "[";
    for (int i = 0; i < hp / 10; i++)
    {
        cout << "#";
    }
    for (int i = 0; i < (maks - hp) / 10; i++)
    {
        cout << "-";
    }
    cout << "]" << endl;
}

int main()
{
    pokazPasekHP(70, 100);
    pokazPasekHP(30, 50);
    pokazPasekHP(100, 100);
    return 0;
}
