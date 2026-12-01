#include <iostream>
using namespace std;

void kupMiecz(int zloto)
{
    if (zloto < 100)
    {
        cout << "Za mało złota." << endl;
        return;
    }
    cout << "Kupujesz miecz. Zostaje: " << zloto - 100 << " złota." << endl;
}

int main()
{
    int zloto;
    cout << "Ile masz złota? ";
    cin >> zloto;
    kupMiecz(zloto);
    return 0;
}
