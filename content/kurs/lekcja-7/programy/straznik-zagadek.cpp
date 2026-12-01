#include <iostream>
#include <string>
#include <cctype>
#include <iomanip>
using namespace std;

int main()
{
    const string SZYFR = "TNPL";   // hasło przesunięte o 1 literę dalej
    const int PROBY = 3;

    // 1. Zapytaj o imię (getline), popraw je: pierwsza litera wielka,
    //    reszta małe. Wypisz „Witaj, IMIĘ!”.
    // 2. Wypisz zagadkę strażnika: „Odszyfruj hasło: TNPL”.
    // 3. Daj graczowi do 3 prób. Odpowiedź zamień na wielkie litery,
    //    zaszyfruj (+1) i porównaj z SZYFR.
    //    Dobra: „Brama się otwiera!”. Zła: „Źle.”.
    //    Po 3 złych: „Brama pozostaje zamknięta.”.
    // 4. Tabela wyników: Gracz, Tury (liczba prób), Punkty
    //    (punkty = (4 - liczba prób) * 10
    //    przy wygranej, 0 przy przegranej), setw: 10, 6 i 8.

    return 0;
}
