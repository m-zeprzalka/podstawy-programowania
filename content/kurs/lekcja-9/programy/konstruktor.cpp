#include <iostream>
#include <string>
using namespace std;

class Potwor
{
public:
    string nazwa;
    int zycie;

    // Konstruktor domyślny: bez parametrów
    Potwor()
    {
        nazwa = "Szczur";
        zycie = 10;
    }

    // Konstruktor z parametrami: wartości podajemy przy tworzeniu obiektu
    Potwor(string nowaNazwa, int noweZycie)
    {
        nazwa = nowaNazwa;
        zycie = noweZycie;
    }

    void pokaz()
    {
        cout << nazwa << ": " << zycie << " HP" << endl;
    }
};

int main()
{
    Potwor szczur;              // konstruktor domyślny
    Potwor smok("Smok", 200);   // konstruktor z parametrami
    szczur.pokaz();
    smok.pokaz();
    return 0;
}
