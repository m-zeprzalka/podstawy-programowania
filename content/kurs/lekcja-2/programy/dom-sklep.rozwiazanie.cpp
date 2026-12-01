#include <iostream>
using namespace std;

int main()
{
    const int CENA_MIKSTURY = 35;
    const int CENA_ELIKSIRU = 250;

    int zloto;
    cout << "Ile masz złota? ";
    cin >> zloto;

    cout << "Mikstur: " << zloto / CENA_MIKSTURY << endl;
    cout << "Reszta: " << zloto % CENA_MIKSTURY << endl;
    cout << "Stać cię na eliksir: " << boolalpha << (zloto >= CENA_ELIKSIRU) << endl;
    return 0;
}
