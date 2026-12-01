#include <iostream>
using namespace std;

int main()
{
    int wybor;
    cout << "Co kupujesz? (1-3): ";
    cin >> wybor;

    switch (wybor)
    {
        case 1:
            cout << "Kupujesz miecz." << endl;
            break;
        case 2:
            cout << "Kupujesz tarczę." << endl;
            break;
        case 3:
            cout << "Kupujesz miksturę." << endl;
            break;
        default:
            cout << "Nie ma takiego towaru." << endl;
    }
    return 0;
}
