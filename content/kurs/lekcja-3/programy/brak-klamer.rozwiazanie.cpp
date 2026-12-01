#include <iostream>
using namespace std;

int main()
{
    int zloto;
    cout << "Ile masz złota? ";
    cin >> zloto;

    if (zloto >= 30)
    {
        cout << "Kupujesz miksturę." << endl;
        zloto -= 30;
    }

    cout << "Zostało złota: " << zloto << endl;
    return 0;
}
