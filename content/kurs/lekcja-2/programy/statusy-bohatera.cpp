#include <iostream>
using namespace std;

int main()
{
    // Każdy bit to jeden status bohatera, jak żarówki z lekcji 0
    const int ZATRUTY = 1;       // 001
    const int NIEWIDZIALNY = 2;  // 010
    const int PODPALONY = 4;     // 100

    int statusy = 0;               // 000: żadnego statusu
    statusy = statusy | ZATRUTY;   // zapal żarówkę „zatruty”
    statusy |= PODPALONY;          // to samo krócej: zapal „podpalony”

    cout << "Statusy jako liczba: " << statusy << endl;
    cout << "Zatruty? " << ((statusy & ZATRUTY) != 0) << endl;
    cout << "Niewidzialny? " << ((statusy & NIEWIDZIALNY) != 0) << endl;

    // Mikstura leczy zatrucie: ~ odwraca bity, & gasi wybraną żarówkę
    statusy &= ~ZATRUTY;
    cout << "Po miksturze: " << statusy << endl;
    return 0;
}
