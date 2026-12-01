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

    int razem = 0;
    for (int i = 0; i < ROZMIAR; i++)
    {
        cout << druzyna[i].imie << ": " << druzyna[i].zycie << " HP" << endl;
        razem += druzyna[i].zycie;
    }
    cout << "Łączne życie drużyny: " << razem << endl;
    return 0;
}
