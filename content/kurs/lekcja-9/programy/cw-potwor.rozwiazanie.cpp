#include <iostream>
#include <string>
using namespace std;

class Potwor
{
public:
    Potwor(int startoweZycie)
    {
        zycie = startoweZycie;
    }

    void otrzymajObrazenia(int ile)
    {
        zycie -= ile;
        if (zycie < 0)
        {
            zycie = 0;
        }
    }

    bool czyZyje()
    {
        return zycie > 0;
    }

private:
    int zycie;
};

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
