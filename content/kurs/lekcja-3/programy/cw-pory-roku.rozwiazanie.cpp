#include <iostream>
using namespace std;

int main()
{
    int miesiac;
    cout << "Numer miesiąca (1-12): ";
    cin >> miesiac;

    switch (miesiac)
    {
        case 12:
        case 1:
        case 2:
            cout << "W królestwie trwa zima." << endl;
            break;
        case 3:
        case 4:
        case 5:
            cout << "W królestwie trwa wiosna." << endl;
            break;
        case 6:
        case 7:
        case 8:
            cout << "W królestwie trwa lato." << endl;
            break;
        case 9:
        case 10:
        case 11:
            cout << "W królestwie trwa jesień." << endl;
            break;
        default:
            cout << "Nie ma takiego miesiąca." << endl;
    }
    return 0;
}
