#include <iostream>
using namespace std;

int main()
{
    int atak;
    int obrona;
    cout << "Atak bohatera: ";
    cin >> atak;
    cout << "Obrona goblina: ";
    cin >> obrona;

    // Mnożenie ma pierwszeństwo przed odejmowaniem, więc nawias nie jest potrzebny
    int obrazenia = atak * 2 - obrona;

    cout << "Obrażenia: " << obrazenia << endl;
    return 0;
}
