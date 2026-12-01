#include <iostream>
#include <string>
using namespace std;

class Prostokat
{
public:
    Prostokat(int s, int w)
    {
        szerokosc = s;
        wysokosc = w;
    }

    void setRozmiar(int s, int w)
    {
        if (s >= 1 && s <= 20 && w >= 1 && w <= 20)
        {
            szerokosc = s;
            wysokosc = w;
        }
        else
        {
            cout << "Zły rozmiar." << endl;
        }
    }

    int pole()
    {
        return szerokosc * wysokosc;
    }

    int obwod()
    {
        return 2 * (szerokosc + wysokosc);
    }

    void rysuj()
    {
        for (int i = 0; i < wysokosc; i++)
        {
            for (int j = 0; j < szerokosc; j++)
            {
                cout << "#";
            }
            cout << endl;
        }
    }

private:
    int szerokosc;
    int wysokosc;
};

int main()
{
    Prostokat p(4, 2);
    p.rysuj();
    cout << "Pole: " << p.pole() << ", obwód: " << p.obwod() << endl;
    p.setRozmiar(0, 5);
    p.setRozmiar(3, 3);
    p.rysuj();
    cout << "Pole: " << p.pole() << ", obwód: " << p.obwod() << endl;
    return 0;
}
