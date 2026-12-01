#include <iostream>
#include <string>
using namespace std;

class Bohater
{
public:
    string imie;
    int zycie;

    Bohater(string noweImie, int noweZycie)
    {
        imie = noweImie;
        zycie = noweZycie;
    }
};

int main()
{
    const int ROZMIAR = 3;
    Bohater druzyna[ROZMIAR] = {
        Bohater("Aria", 30),
        Bohater("Borin", 45),
        Bohater("Celeste", 25)
    };

    // Wypisz każdego bohatera w osobnej linii: „Aria: 30 HP”,
    // a na końcu „Łączne życie drużyny: …”.

    return 0;
}
