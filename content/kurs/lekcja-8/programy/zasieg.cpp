#include <iostream>
using namespace std;

const int MAKS_ZYCIE = 100;   // stała globalna: widać ją wszędzie
int punkty = 0;                // zmienna globalna: lepiej jej unikać

void zdobadzPunkty(int ile)
{
    int bonus = 5;             // zmienna lokalna: istnieje tylko w tej funkcji
    punkty += ile + bonus;
}

int main()
{
    int zycie = MAKS_ZYCIE;    // lokalna zmienna funkcji main
    zdobadzPunkty(10);
    zdobadzPunkty(20);

    for (int i = 1; i <= 2; i++)   // i istnieje tylko w pętli
    {
        cout << "Tura " << i << endl;
    }

    cout << "Życie: " << zycie << ", punkty: " << punkty << endl;
    // cout << bonus;   // błąd: bonus nie istnieje w main
    // cout << i;       // błąd: i nie istnieje poza pętlą
    return 0;
}
