#include <iostream>
using namespace std;

int main()
{
    int wybor;
    do
    {
        // Ciało wykona się co najmniej raz: menu pojawi się zawsze
        cout << "1. Graj  0. Wyjdź" << endl;
        cout << "Twój wybór: ";
        cin >> wybor;
        if (wybor == 1)
        {
            cout << "Walczysz z goblinem!" << endl;
        }
    } while (wybor != 0);   // średnik na końcu jest obowiązkowy

    cout << "Do zobaczenia!" << endl;
    return 0;
}
