#include <iostream>
#include <string>
using namespace std;

class Sakiewka
{
public:
    int zloto;

    bool stac(int cena)
    {
        return zloto >= cena;
    }
};

int main()
{
    Sakiewka sakiewka;
    sakiewka.zloto = 120;

    int cena;
    cin >> cena;
    while (cena != 0)
    {
        if (sakiewka.stac(cena))
        {
            sakiewka.zloto -= cena;
            cout << "Kupione. Zostaje: " << sakiewka.zloto << endl;
        }
        else
        {
            cout << "Nie stać cię." << endl;
        }
        cin >> cena;
    }
    return 0;
}
