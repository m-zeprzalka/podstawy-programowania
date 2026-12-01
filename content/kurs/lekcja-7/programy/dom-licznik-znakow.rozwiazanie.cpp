#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main()
{
    string wiadomosc;
    cout << "Wiadomość: ";
    getline(cin, wiadomosc);

    int wielkie = 0;
    int male = 0;
    int cyfry = 0;
    int spacje = 0;
    int dlugosc = wiadomosc.length();
    for (int i = 0; i < dlugosc; i++)
    {
        char z = wiadomosc[i];
        if (isupper(z))
        {
            wielkie++;
        }
        else if (islower(z))
        {
            male++;
        }
        else if (isdigit(z))
        {
            cyfry++;
        }
        else if (z == ' ')
        {
            spacje++;
        }
    }
    cout << "Wielkie: " << wielkie << endl;
    cout << "Małe: " << male << endl;
    cout << "Cyfry: " << cyfry << endl;
    cout << "Spacje: " << spacje << endl;
    return 0;
}
