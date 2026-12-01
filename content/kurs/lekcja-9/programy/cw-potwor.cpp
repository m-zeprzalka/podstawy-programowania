#include <iostream>
#include <string>
using namespace std;

// Napisz klasę Potwor:
//  - pole prywatne zycie, ustawiane w konstruktorze Potwor(int startoweZycie),
//  - otrzymajObrazenia(int ile): odejmuje życie, ale nie poniżej 0,
//  - czyZyje(): zwraca true, gdy życie jest większe od 0.

int main()
{
    int zycie;
    int cios;
    cin >> zycie >> cios;
    Potwor potwor(zycie);

    int ciosy = 0;
    while (potwor.czyZyje())
    {
        potwor.otrzymajObrazenia(cios);
        ciosy++;
    }
    cout << "Potwór pokonany. Liczba ciosów: " << ciosy << endl;
    return 0;
}
