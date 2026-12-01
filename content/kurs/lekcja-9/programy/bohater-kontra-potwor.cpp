#include <iostream>
#include <string>
using namespace std;

// Napisz dwie klasy: Bohater i Potwor (opis zadania jest nad edytorem).
// Funkcja main jest gotowa i korzysta z ich metod.

int main()
{
    string imie;
    int zycie;
    int atak;
    cout << "Imię, życie i atak bohatera: ";
    cin >> imie >> zycie >> atak;

    Bohater bohater(imie, zycie, atak);
    Potwor troll("Troll", 40, 7);

    int tura = 0;
    while (bohater.czyZyje() && troll.czyZyje())
    {
        tura++;
        troll.otrzymajObrazenia(bohater.zadajCios());
        if (troll.czyZyje())
        {
            bohater.otrzymajObrazenia(troll.zadajCios());
        }
        cout << "Tura " << tura << ": ";
        bohater.pokaz();
        cout << " | ";
        troll.pokaz();
        cout << endl;
    }

    if (bohater.czyZyje())
    {
        cout << bohater.getImie() << " wygrywa!" << endl;
    }
    else
    {
        cout << "Troll wygrywa." << endl;
    }
    return 0;
}
