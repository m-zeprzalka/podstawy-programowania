#include <iostream>
#include <string>
using namespace std;

class Warstwa
{
public:
    Warstwa(string nowaNazwa)
    {
        nazwa = nowaNazwa;
        krycie = 100;
        widoczna = true;
    }

    void setKrycie(int k)
    {
        if (k < 0)
        {
            k = 0;
        }
        if (k > 100)
        {
            k = 100;
        }
        krycie = k;
    }

    void ukryj()
    {
        widoczna = false;
    }

    void pokaz()
    {
        widoczna = true;
    }

    void opis()
    {
        cout << nazwa << ": krycie " << krycie << "%, ";
        if (widoczna)
        {
            cout << "widoczna" << endl;
        }
        else
        {
            cout << "ukryta" << endl;
        }
    }

private:
    string nazwa;
    int krycie;
    bool widoczna;
};

int main()
{
    Warstwa tlo("Tło");
    Warstwa cien("Cień");
    cien.setKrycie(40);
    tlo.ukryj();
    tlo.opis();
    cien.opis();
    cien.setKrycie(150);
    tlo.pokaz();
    tlo.setKrycie(-20);
    tlo.opis();
    cien.opis();
    return 0;
}
