#include <iostream>
#include <string>
using namespace std;

// Uzupełnij klasę Kolko:
//  - konstruktor Kolko(string nowyKolor, double nowaWielkosc),
//  - metoda skaluj(double oIle): mnoży wielkość przez oIle.

class Kolko
{
public:
    string kolor;
    double wielkosc;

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
