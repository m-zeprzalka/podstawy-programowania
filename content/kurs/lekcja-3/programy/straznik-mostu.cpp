#include <iostream>
using namespace std;

int main()
{
    int poziom;
    int zloto;
    bool maMiecz;
    cout << "Twój poziom, złoto i czy masz miecz (1/0): ";
    cin >> poziom >> zloto >> maMiecz;

    cout << "Strażnik mostu zagradza ci drogę." << endl;
    cout << "1. Zapłać myto (50 złota)" << endl;
    cout << "2. Walcz" << endl;
    cout << "3. Odpowiedz na zagadkę" << endl;

    int wybor;
    cout << "Co robisz? ";
    cin >> wybor;

    // Obsłuż wybór (zasady są w treści zadania)

    cout << "Koniec rundy." << endl;
    return 0;
}
