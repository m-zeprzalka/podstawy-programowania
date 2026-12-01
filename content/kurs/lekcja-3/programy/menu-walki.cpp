#include <iostream>
using namespace std;

int main()
{
    int wybor;
    cout << "1. Atak  2. Obrona  3. Mikstura  4. Ucieczka" << endl;
    cout << "Wybierz akcję (1-4): ";
    cin >> wybor;

    switch (wybor)
    {
        case 1:
            cout << "Atakujesz mieczem." << endl;
            break;   // koniec tego przypadku, wyjdź ze switch
        case 2:
            cout << "Bronisz się tarczą." << endl;
            break;
        case 3:
            cout << "Pijesz miksturę." << endl;
            break;
        case 4:
            cout << "Uciekasz!" << endl;
            break;
        default:   // każda inna liczba
            cout << "Nie ma takiej opcji." << endl;
    }
    return 0;
}
