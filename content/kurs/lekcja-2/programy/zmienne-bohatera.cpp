#include <iostream>
using namespace std;

int main()
{
    // Deklaracja: typ i nazwa. Pudełko już jest, ale nic do niego nie włożyliśmy.
    int zloto;
    // Przypisanie: wkładamy wartość do pudełka
    zloto = 50;

    // Deklaracja z inicjalizacją: pudełko od razu z wartością
    int zycie = 100;

    // Stała (const): wartości nie da się później zmienić
    const int MAKS_ZYCIE = 100;

    cout << "Złoto: " << zloto << endl;
    cout << "Życie: " << zycie << "/" << MAKS_ZYCIE << endl;

    // Goblin kradnie 20 sztuk złota: nowa wartość zastępuje starą
    zloto = zloto - 20;
    cout << "Złoto po kradzieży: " << zloto << endl;
    return 0;
}
