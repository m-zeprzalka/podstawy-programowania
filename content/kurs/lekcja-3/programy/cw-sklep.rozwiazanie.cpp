#include <iostream>
using namespace std;

int main()
{
    int wybor;
    int zloto;
    cout << "1. Miecz (120)  2. Tarcza (80)  3. Mikstura (30)" << endl;
    cout << "Co kupujesz? ";
    cin >> wybor;
    cout << "Ile masz złota? ";
    cin >> zloto;

    switch (wybor)
    {
        case 1:
            if (zloto >= 120)
            {
                cout << "Kupujesz miecz. Zostało złota: " << zloto - 120 << endl;
            }
            else
            {
                cout << "Za mało złota." << endl;
            }
            break;
        case 2:
            if (zloto >= 80)
            {
                cout << "Kupujesz tarczę. Zostało złota: " << zloto - 80 << endl;
            }
            else
            {
                cout << "Za mało złota." << endl;
            }
            break;
        case 3:
            if (zloto >= 30)
            {
                cout << "Kupujesz miksturę. Zostało złota: " << zloto - 30 << endl;
            }
            else
            {
                cout << "Za mało złota." << endl;
            }
            break;
        default:
            cout << "Nie ma takiego towaru." << endl;
    }
    return 0;
}
