#include <iostream>
using namespace std;

int main()
{
    int mana = 0;
    if (mana)
    {
        cout << "Rzucasz zaklęcie." << endl;
    }
    else
    {
        cout << "Brak many!" << endl;
    }

    mana = 15;
    if (mana)
    {
        cout << "Rzucasz zaklęcie." << endl;
    }
    else
    {
        cout << "Brak many!" << endl;
    }
    return 0;
}
