#include <iostream>
#include <string>
using namespace std;

class Kolko
{
public:
    string kolor;
    double wielkosc;

    Kolko(string nowyKolor, double nowaWielkosc)
    {
        kolor = nowyKolor;
        wielkosc = nowaWielkosc;
    }

    void skaluj(double oIle)
    {
        wielkosc *= oIle;
    }

    void wyswietlInfo()
    {
        cout << "Kółko " << kolor << ", wielkość " << wielkosc << endl;
    }
};

int main()
{
    Kolko slonce("żółte", 40);
    Kolko ksiezyc("srebrne", 10);
    slonce.wyswietlInfo();
    ksiezyc.skaluj(2.5);
    ksiezyc.wyswietlInfo();
    return 0;
}
