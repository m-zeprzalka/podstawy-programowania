#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main()
{
    char znak;
    cout << "Wpisz znak: ";
    cin >> znak;

    if (isdigit(znak))
    {
        cout << "To cyfra." << endl;
    }
    else if (isalpha(znak))
    {
        cout << "To litera." << endl;
        if (isupper(znak))
        {
            cout << "Wielka. Mała wersja: " << (char)tolower(znak) << endl;
        }
        else
        {
            cout << "Mała. Wielka wersja: " << (char)toupper(znak) << endl;
        }
    }
    else
    {
        cout << "To inny znak." << endl;
    }
    return 0;
}
