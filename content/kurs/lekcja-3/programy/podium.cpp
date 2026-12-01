#include <iostream>
using namespace std;

int main()
{
    int a;
    int b;
    int c;
    cout << "Podaj punkty a, b, c: ";
    cin >> a >> b >> c;

    // Wynik: punkty od najmniejszych do największych
    if (a <= b)
    {
        if (b <= c)
            cout << a << " " << b << " " << c << endl;
        else if (a <= c)
            cout << a << " " << c << " " << b << endl;
        else
            cout << c << " " << a << " " << b << endl;
    }
    else
    {
        if (a <= c)
            cout << b << " " << a << " " << c << endl;
        else if (b <= c)
            cout << b << " " << c << " " << a << endl;
        else
            cout << c << " " << b << " " << a << endl;
    }
    return 0;
}
