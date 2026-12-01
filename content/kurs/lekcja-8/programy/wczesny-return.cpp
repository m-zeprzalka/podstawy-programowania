#include <iostream>
#include <cstdlib>   // exit
using namespace std;

void otworzSkrzynie(int klucze)
{
    if (klucze == 0)
    {
        cout << "Brak klucza." << endl;
        return;   // koniec funkcji, reszta się nie wykona
    }
    cout << "Skrzynia otwarta!" << endl;
}

void zakonczGre()
{
    cout << "Koniec gry." << endl;
    exit(0);   // koniec CAŁEGO programu, 0 = wszystko w porządku
}

int main()
{
    otworzSkrzynie(0);
    otworzSkrzynie(2);
    zakonczGre();
    cout << "Tego nikt nie zobaczy." << endl;
    return 0;
}
