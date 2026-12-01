#include <iostream>
using namespace std;

int main()
{
    char klawisz;
    cout << "Ruch (w/a/s/d): ";
    cin >> klawisz;

    switch (klawisz)
    {
        case 'w':
        case 'W':   // dwa case jeden pod drugim: ta sama reakcja dla obu liter
            cout << "Idziesz na północ." << endl;
            break;
        case 's':
        case 'S':
            cout << "Idziesz na południe." << endl;
            break;
        case 'a':
        case 'A':
            cout << "Idziesz na zachód." << endl;
            break;
        case 'd':
        case 'D':
            cout << "Idziesz na wschód." << endl;
            break;
        default:
            cout << "Nie ma takiego kierunku." << endl;
    }
    return 0;
}
