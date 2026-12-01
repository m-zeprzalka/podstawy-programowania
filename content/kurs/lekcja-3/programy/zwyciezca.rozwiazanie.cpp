#include <iostream>
using namespace std;

int main()
{
    int a;
    int b;
    int c;
    cout << "Punkty trzech graczy: ";
    cin >> a >> b >> c;

    // Zagnieżdżone if: najpierw porównujemy a z b, potem zwycięzcę tej pary z c
    if (a >= b)
    {
        if (a >= c)
        {
            cout << "Najwięcej punktów: " << a << endl;
        }
        else
        {
            cout << "Najwięcej punktów: " << c << endl;
        }
    }
    else
    {
        if (b >= c)
        {
            cout << "Najwięcej punktów: " << b << endl;
        }
        else
        {
            cout << "Najwięcej punktów: " << c << endl;
        }
    }
    return 0;
}
