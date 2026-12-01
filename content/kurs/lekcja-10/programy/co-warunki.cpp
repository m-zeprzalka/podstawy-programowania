#include <iostream>
using namespace std;

int main()
{
    int hp = 35;
    bool tarcza = false;
    if (hp > 50 || tarcza)
    {
        cout << "Silny" << endl;
    }
    else if (hp > 30 && !tarcza)
    {
        cout << "Ranny" << endl;
    }
    else
    {
        cout << "Krytyczny" << endl;
    }
    return 0;
}
