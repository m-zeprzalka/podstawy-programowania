#include <iostream>
using namespace std;

int main()
{
    const int DRUZYNY = 3;
    const int RUNDY = 4;
    int punkty[DRUZYNY][RUNDY];

    // Wczytaj punkty: wiersz po wierszu (drużyna po drużynie)
    for (int d = 0; d < DRUZYNY; d++)
    {
        for (int r = 0; r < RUNDY; r++)
        {
            cin >> punkty[d][r];
        }
    }

    // Policz sumę każdej rundy (kolumny) i wypisz:
    // „Runda 1: …” do „Runda 4: …”.

    return 0;
}
