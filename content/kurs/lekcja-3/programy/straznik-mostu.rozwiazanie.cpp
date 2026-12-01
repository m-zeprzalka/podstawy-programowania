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

    int odpowiedz;   // przyda się przy zagadce
    switch (wybor)
    {
        case 1:
            if (zloto >= 50)
            {
                zloto -= 50;
                cout << "Płacisz. Strażnik cię przepuszcza." << endl;
                cout << "Zostało złota: " << zloto << endl;
            }
            else
            {
                cout << "Masz za mało złota. Strażnik się śmieje." << endl;
            }
            break;
        case 2:
            if (poziom >= 5 && maMiecz)
            {
                cout << "Pokonujesz strażnika!" << endl;
            }
            else if (poziom >= 5 || maMiecz)
            {
                cout << "Walka jest wyrównana. Wycofujesz się." << endl;
            }
            else
            {
                cout << "Strażnik cię pokonuje. Koniec gry." << endl;
            }
            break;
        case 3:
            cout << "Ile nóg ma pająk? ";
            cin >> odpowiedz;
            cout << (odpowiedz == 8 ? "Zgadza się! Przechodzisz przez most."
                                    : "Zła odpowiedź. Most się zapada!")
                 << endl;
            break;
        default:
            cout << "Strażnik nie rozumie. Stoi dalej na moście." << endl;
    }

    cout << "Koniec rundy." << endl;
    return 0;
}
