#include <iostream>
#include <string>
using namespace std;

class Bohater
{
public:
    Bohater(string noweImie, int noweZycie, int nowyAtak)
    {
        imie = noweImie;
        atak = nowyAtak;
        setZycie(noweZycie);
    }

    string getImie()
    {
        return imie;
    }

    void setZycie(int noweZycie)
    {
        if (noweZycie < 0)
        {
            zycie = 0;
        }
        else
        {
            zycie = noweZycie;
        }
    }

    int zadajCios()
    {
        return atak;
    }

    void otrzymajObrazenia(int ile)
    {
        setZycie(zycie - ile);
    }

    bool czyZyje()
    {
        return zycie > 0;
    }

    void pokaz()
    {
        cout << imie << " " << zycie << " HP";
    }

private:
    string imie;
    int zycie;
    int atak;
};

class Potwor
{
public:
    Potwor(string noweImie, int noweZycie, int nowyAtak)
    {
        imie = noweImie;
        atak = nowyAtak;
        setZycie(noweZycie);
    }

    string getImie()
    {
        return imie;
    }

    void setZycie(int noweZycie)
    {
        if (noweZycie < 0)
        {
            zycie = 0;
        }
        else
        {
            zycie = noweZycie;
        }
    }

    int zadajCios()
    {
        return atak;
    }

    void otrzymajObrazenia(int ile)
    {
        setZycie(zycie - ile);
    }

    bool czyZyje()
    {
        return zycie > 0;
    }

    void pokaz()
    {
        cout << imie << " " << zycie << " HP";
    }

private:
    string imie;
    int zycie;
    int atak;
};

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
