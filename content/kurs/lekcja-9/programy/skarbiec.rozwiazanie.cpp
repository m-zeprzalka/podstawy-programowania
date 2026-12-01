#include <iostream>
#include <string>
using namespace std;

class Skarbiec
{
public:
    Skarbiec()
    {
        zloto = 0;
    }

    void wplac(int ile)
    {
        zloto += ile;
    }

    void wyplac(int ile)
    {
        if (ile > zloto)
        {
            cout << "Za mało złota w skarbcu." << endl;
            return;
        }
        zloto -= ile;
    }

    int getZloto()
    {
        return zloto;
    }

private:
    int zloto;
};

int main()
{
    Skarbiec skarbiec;
    int wplata;
    int wyplata;
    cin >> wplata >> wyplata;
    skarbiec.wplac(wplata);
    skarbiec.wyplac(wyplata);
    cout << "W skarbcu: " << skarbiec.getZloto() << endl;
    return 0;
}
