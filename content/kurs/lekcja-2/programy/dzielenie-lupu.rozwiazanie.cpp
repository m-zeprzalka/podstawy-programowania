#include <iostream>
using namespace std;

int main()
{
    int monety;
    int gracze;
    cout << "Ile monet w skrzyni? ";
    cin >> monety;
    cout << "Ilu graczy? ";
    cin >> gracze;

    // Dzielenie liczb całkowitych odcina resztę, a % podaje właśnie tę resztę
    int naGracza = monety / gracze;
    int dlaKarczmarza = monety % gracze;

    cout << "Każdy gracz dostaje: " << naGracza << endl;
    cout << "Karczmarz dostaje: " << dlaKarczmarza << endl;
    return 0;
}
