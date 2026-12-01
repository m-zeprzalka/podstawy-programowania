#include <iostream>
using namespace std;

int main()
{
    double a;
    double b;
    char dzialanie;
    cout << "Działanie (np. 6 * 7): ";
    cin >> a >> dzialanie >> b;

    switch (dzialanie)
    {
        case '+':
            cout << "Wynik: " << a + b << endl;
            break;
        case '-':
            cout << "Wynik: " << a - b << endl;
            break;
        case '*':
            cout << "Wynik: " << a * b << endl;
            break;
        case '/':
            // == 0 jest tu w porządku: b przychodzi prosto z klawiatury, nic nie było liczone
            if (b == 0)
            {
                cout << "Nie dziel przez zero!" << endl;
            }
            else
            {
                cout << "Wynik: " << a / b << endl;
            }
            break;
        default:
            cout << "Nieznane działanie." << endl;
    }
    return 0;
}
