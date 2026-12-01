#include <iostream>
using namespace std;

int main()
{
    int a;
    int b;
    int c;
    cout << "Punkty trzech graczy: ";
    cin >> a >> b >> c;

    // Ten sam schemat co podium rosnąco, tylko z odwróconymi porównaniami
    if (a >= b)
    {
        if (b >= c)
            cout << a << " " << b << " " << c << endl;
        else if (a >= c)
            cout << a << " " << c << " " << b << endl;
        else
            cout << c << " " << a << " " << b << endl;
    }
    else
    {
        if (a >= c)
            cout << b << " " << a << " " << c << endl;
        else if (b >= c)
            cout << b << " " << c << " " << a << endl;
        else
            cout << c << " " << b << " " << a << endl;
    }
    return 0;
}
